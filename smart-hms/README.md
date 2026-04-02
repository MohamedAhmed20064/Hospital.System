# 🏥 Smart HMS: AI-Enhanced Hospital Management & Scheduling System

A centralized hospital management system with EHR, doctor scheduling, appointment management, medical report archiving, and an AI module for:

- **No-Show Prediction** — RandomForest trained on real Kaggle data (110k+ records)
- **Peak Hour Forecasting** — time-series heuristic with staffing recommendations
- **Resource Allocation** — AI-driven staffing suggestions

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + TypeScript + TailwindCSS + Recharts |
| Backend | Node.js + Express + TypeScript + Prisma ORM + Zod |
| Database | PostgreSQL 16 |
| AI Service | Python FastAPI + scikit-learn (RandomForest) + Pandas |
| Auth | JWT + bcrypt + RBAC (Admin / Doctor / Receptionist) |

## Project Structure

```
smart-hms/
├── backend/          # Express TS API server
├── ai-service/       # Python FastAPI ML microservice
│   ├── data/         # Kaggle no-show dataset
│   ├── models/       # Trained .pkl model files
│   ├── training/     # ML pipeline (preprocess, train, predict)
│   └── main.py       # FastAPI entry point
├── frontend/         # React + Vite SPA
└── docker-compose.yml
```

## Quick Start

### 1. Prerequisites
- Node.js 18+
- Python 3.10+
- PostgreSQL 16 (or Docker)

### 2. Start PostgreSQL

```bash
docker compose up postgres -d
```

### 3. Backend Setup

```bash
cd backend
npm install
cp .env.example .env          # edit DATABASE_URL if needed
npx prisma migrate dev --name init
npx prisma db seed
```

### 4. AI Service Setup

```bash
cd ai-service
pip install -r requirements.txt

# Train the model (one-time, auto-runs on first startup too)
python -m training.train_model
```

### 5. Frontend Setup

```bash
cd frontend
npm install
```

### 6. Run Everything

From the project root:

```bash
npm install          # install concurrently
npm run dev          # starts backend, frontend & ai-service
```

Or individually:

```bash
npm run dev:backend      # http://localhost:4000
npm run dev:frontend     # http://localhost:5173
npm run dev:ai           # http://localhost:8000
```

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@smarthms.com | admin123 |
| Doctor | dr.smith@smarthms.com | doctor123 |
| Doctor | dr.jones@smarthms.com | doctor123 |
| Receptionist | reception@smarthms.com | recep123 |

## AI Endpoints

### POST /predict/noshow
```json
// Request
{ "age": 50, "gender": 1, "sms_received": 1 }

// Response
{ "probability": 0.72, "risk_level": "high" }
```

### POST /predict/peaks
```json
// Response
{
  "peaks": [{"hour": 10, "day_of_week": 1, "expected_load": 8.0}],
  "staffing_recommendation": {
    "message": "Peak expected load is 8.0 patients/hour.",
    "peak_hours": [9, 10, 11],
    "recommended_extra_staff": 1,
    "recommended_total_doctors": 2
  }
}
```

## License

MIT
