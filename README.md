# Tok Cleaner

Tok Cleaner is a multi-tenant Dockerized web application to manage TikTok followings. It helps users identify and remove inactive accounts from their following list.

## Features
- **Multi-tenancy**: Users can register and manage their own data.
- **Scanning**: 
    - **Full Scan**: Scans all followed accounts.
    - **Incremental Scan**: Checks a subset (e.g., 200) of accounts daily.
- **Dashboard**: View scan status, history, and results.
- **Notifications**: (Simulated) Email, Slack, and Discord alerts upon scan completion.

## Tech Stack
- **Frontend**: Next.js 15, Tailwind CSS, TypeScript
- **Backend**: FastAPI, SQLAlchemy (Async), Pydantic
- **Database**: PostgreSQL 15
- **Queue**: Redis, Celery
- **Infrastructure**: Docker Compose

## Quick Start

1.  **Start the stack**:
    ```bash
    docker compose up --build -d
    ```

2.  **Access the App**:
    - Frontend: [http://localhost:3000](http://localhost:3000)
    - Backend Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

3.  **Simulation Mode**:
    - The current version runs in **Simulation Mode**. No real TikTok credentials are required.
    - Scans will return mock data with some accounts marked as `inactive`.

## Development
- Frontend code: `./frontend`
- Backend code: `./backend`
- Database data is persisted in the `postgres_data` volume.

## License
MIT
