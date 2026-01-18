from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app import crud, schemas, models
from app.database import get_db
from app.deps import get_current_user

router = APIRouter()

@router.post("/", response_model=schemas.User)
async def create_user(user: schemas.UserCreate, db: AsyncSession = Depends(get_db)):
    db_user = await crud.get_user_by_email(db, email=user.email)
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    return await crud.create_user(db=db, user=user)

@router.get("/me", response_model=schemas.User)
async def read_users_me(current_user: models.User = Depends(get_current_user)):
    return current_user

@router.put("/me", response_model=schemas.User)
async def update_user_me(
    user_update: schemas.UserUpdate,
    current_user: models.User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Update fields
    # Since we are using async session and current_user is attached to session (lazy loading might be issue if detached)
    # But usually Depends(get_current_user) returns an instance. We should merge or update it.
    
    # We need to make sure we are working with an attached instance or re-query.
    # get_current_user implementation fetches it fresh, so it should be attached to 'db' session if we passed db to it.
    # However, in deps.py we have a separate 'db' definition in Depends.
    # Best practice: use the 'db' passed here to get the user or merge.
    
    # Simple re-fetch to be safe and update
    db_user = await db.get(models.User, current_user.id)
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    update_data = user_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_user, key, value)

    db.add(db_user)
    await db.commit()
    await db.refresh(db_user)
    return db_user

@router.get("/following", response_model=List[schemas.FollowedAccount])
async def read_following(
    current_user: models.User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    return await crud.get_followed_accounts(db=db, user_id=current_user.id)
