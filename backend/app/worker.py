import asyncio
from celery import Celery
from app.config import settings
from app.database import AsyncSessionLocal
from app import models
from app.scanner import TikTokScanner
from app.notifier import notifier
from sqlalchemy import select

celery = Celery(__name__)
celery.conf.broker_url = settings.REDIS_URL
celery.conf.result_backend = settings.REDIS_URL

# Need to run async code in sync celery task
def run_async(coro):
    loop = asyncio.get_event_loop()
    return loop.run_until_complete(coro)

@celery.task(name="scan_task")
def scan_task(job_id: int):
    async def _process_scan():
        async with AsyncSessionLocal() as db:
            # Fetch Job
            result = await db.execute(select(models.ScanJob).filter(models.ScanJob.id == job_id))
            job = result.scalars().first()
            if not job:
                print(f"Job {job_id} not found")
                return

            # Update status to processing
            job.status = "processing"
            await db.commit()

            try:
                # Initialize Scanner
                scanner = TikTokScanner(user_id=job.user_id, db=db)
                full_scan = (job.job_type == "full")
                
                # Perform Scan
                results = await scanner.scan_following(full_scan=full_scan)
                
                # Save results
                for res in results:
                    # Check if exists
                    acct_result = await db.execute(select(models.FollowedAccount).filter(
                        models.FollowedAccount.user_id == job.user_id,
                        models.FollowedAccount.tiktok_username == res['tiktok_username']
                    ))
                    acct = acct_result.scalars().first()
                    
                    if acct:
                        acct.last_posted_at = res['last_posted_at']
                        acct.last_scanned_at = res['last_scanned_at']
                        acct.status = res['status']
                    else:
                        new_acct = models.FollowedAccount(
                            user_id=job.user_id,
                            tiktok_username=res['tiktok_username'],
                            nickname=res['nickname'],
                            avatar_url=res['avatar_url'],
                            last_posted_at=res['last_posted_at'],
                            last_scanned_at=res['last_scanned_at'],
                            status=res['status']
                        )
                        db.add(new_acct)
                
                job.status = "completed"
                job.result_summary = f"Scanned {len(results)} accounts."
                job.completed_at = datetime.utcnow()
                await db.commit()
                
                # Fetch fresh user data for preferences
                # We need to re-fetch or use a relationship if loaded, usually fresh fetch is safer
                user_res = await db.execute(select(models.User).filter(models.User.id == job.user_id))
                user = user_res.scalars().first()
                
                if user:
                    msg = f"Tok Cleaner: Scan finished! Found {len([r for r in results if r['status'] == 'inactive'])} inactive accounts."
                    if user.notify_slack and user.slack_webhook_url:
                        await notifier.send_slack_notification(user.slack_webhook_url, msg)
                    if user.notify_discord and user.discord_webhook_url:
                        await notifier.send_discord_notification(user.discord_webhook_url, msg)
                    if user.notify_email: # Always true by default in model
                        await notifier.send_email_notification(user.email, "Scan Completed", msg)
                
            except Exception as e:
                print(f"Error in scan job {job_id}: {e}")
                job.status = "failed"
                job.result_summary = str(e)
                await db.commit()
    
    from datetime import datetime # Import local to avoid issues
    # Run the async loop
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    loop.run_until_complete(_process_scan())
    loop.close()
    
    return f"Scan job {job_id} finished"
