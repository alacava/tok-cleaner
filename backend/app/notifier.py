import logging
import aiohttp
from typing import List

logger = logging.getLogger(__name__)

class Notifier:
    def __init__(self):
        pass

    async def send_slack_notification(self, webhook_url: str, message: str):
        if not webhook_url:
            return
        async with aiohttp.ClientSession() as session:
            try:
                payload = {"text": message}
                async with session.post(webhook_url, json=payload) as response:
                    if response.status != 200:
                        logger.error(f"Failed to send Slack notification: {response.status}")
            except Exception as e:
                logger.error(f"Error sending Slack notification: {e}")

    async def send_discord_notification(self, webhook_url: str, message: str):
        if not webhook_url:
            return
        async with aiohttp.ClientSession() as session:
            try:
                payload = {"content": message}
                async with session.post(webhook_url, json=payload) as response:
                    if response.status not in (200, 204):
                        logger.error(f"Failed to send Discord notification: {response.status}")
            except Exception as e:
                logger.error(f"Error sending Discord notification: {e}")

    async def send_email_notification(self, email: str, subject: str, body: str):
        # For MVP, we will just log the email.
        # Real implementation would use SMTP or an API like SendGrid/SES
        logger.info(f"SIMULATED EMAIL to {email} | Subject: {subject} | Body: {body}")

notifier = Notifier()
