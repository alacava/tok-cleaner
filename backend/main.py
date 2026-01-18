from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routers import auth, users, scanner

import asyncio

app = FastAPI(title="Tok Cleaner API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    max_retries = 10
    retry_interval = 2
    
    for i in range(max_retries):
        try:
            async with engine.begin() as conn:
                await conn.run_sync(Base.metadata.create_all)
            print("Database connected and tables created.")
            break
        except Exception as e:
            print(f"Database connection attempt {i+1}/{max_retries} failed: {e}")
            if i < max_retries - 1:
                print(f"Retrying in {retry_interval} seconds...")
                await asyncio.sleep(retry_interval)
            else:
                print("Could not connect to database. Exiting.")
                raise e

app.include_router(auth.router, tags=["auth"])
app.include_router(users.router, prefix="/users", tags=["users"])
app.include_router(scanner.router, prefix="/scanner", tags=["scanner"])

@app.get("/")
async def root():
    return {"message": "Welcome to Tok Cleaner API"}

@app.get("/health")
async def health_check():
    return {"status": "ok"}
