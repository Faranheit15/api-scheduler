# API Scheduler (Cron-like) - "Backend"

A high-performance, distributed-ready HTTP request scheduler built with FastAPI, PostgreSQL, and SQLAlchemy.

## 🚀 Key Features
- **Transactional Polling:** Uses `SELECT ... FOR UPDATE SKIP LOCKED` to ensure multiple worker instances never process the same schedule.
- **Drift Correction:** Calculates `next_run_at` based on the previous scheduled time, not the execution time, ensuring long-term cadence accuracy.
- **Observability:** Full request/response logging stored in PostgreSQL with error classification (DNS, Timeout, 4xx, 5xx).
- **Graceful Restarts:** State is persisted in DB; workers pick up missed tasks immediately upon reboot.

## 🛠 Tech Stack
- **Backend:** FastAPI (Asynchronous)
- **Database:** PostgreSQL (Neon DB)
- **ORM:** SQLAlchemy 2.0 (Async)
- **HTTP Client:** HTTPX (Async)
- **Deployment:** Docker & Docker Compose

## 🏗 Architecture Decisions
1. **Database as a Queue:** Instead of adding Redis/Celery (which adds infra complexity), we used the Transactional Polling pattern. This makes the system stateless and horizontally scalable.
2. **Decoupled Execution:** The Scheduler loop only creates "Intent" (Run records). The actual HTTP execution happens in a non-blocking background task, preventing slow external APIs from bottlenecking the scheduler.
3. **Atomic State Transitions:** Run creation and Schedule updates happen in a single ACID transaction.

## 🚦 Getting Started

### Local Setup
1. **Clone the repo:**
   ```bash
   git clone <repo-url>
   cd backend
   ```
2. **Environment Variables:**
   Create a `.env` file:
   ```env
   DATABASE_URL=postgresql+asyncpg://user:pass@host/neondb
   ```
3. **Install Dependencies:**
   ```bash
   pip install -r requirements.txt
   ```
4. **Run the App:**
   ```bash
   uvicorn app.main:app --reload
   ```

### Docker Setup
```bash
docker-compose up --build
```

## 📈 API Documentation
Once running, visit:
- **Swagger UI:** `http://localhost:8000/docs`
- **Metrics:** `http://localhost:8000/api/v1/metrics`

## 🔮 Future Improvements
- **Exponential Backoff:** Implement retry logic for failed attempts.
- **Webhooks:** Notify a callback URL when a schedule expires or fails repeatedly.
- **User Auth:** Add JWT-based multi-tenancy.
```