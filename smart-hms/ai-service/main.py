"""
Smart HMS AI Service — FastAPI application.

Serves two prediction endpoints:
  POST /predict/noshow   → appointment no-show probability  (real Kaggle-trained model)
  POST /predict/peaks    → peak-hour forecast + staffing     (kept from original module)

Run:
    uvicorn main:app --reload --port 8000
"""

import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional

# --------------- peak model (original) ---------------
from app.models.peak import peak_model
from app.schemas import PeakRequest, PeakResponse

# --------------- no-show predictor (new real model) ---
from training.predict import predict_noshow as _predict_noshow

MODEL_PKL = os.path.join(os.path.dirname(__file__), "models", "noshow_model.pkl")


# ---------- Pydantic schemas ----------

class NoshowInput(BaseModel):
    age: int = Field(30, ge=0, le=115, description="Patient age")
    gender: int = Field(0, ge=0, le=1, description="0=Female, 1=Male")
    scholarship: int = Field(0, ge=0, le=1)
    hipertension: int = Field(0, ge=0, le=1)
    diabetes: int = Field(0, ge=0, le=1)
    alcoholism: int = Field(0, ge=0, le=1)
    sms_received: int = Field(0, ge=0, le=1)
    day_of_week: int = Field(2, ge=0, le=6, description="0=Mon … 6=Sun")
    hour_of_day: int = Field(10, ge=0, le=23)


class NoshowOutput(BaseModel):
    probability: float
    risk_level: str


# ---------- lifespan ----------

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Train no-show model if .pkl doesn't exist yet
    if not os.path.exists(MODEL_PKL):
        print("⚙️  No-show model not found — training from Kaggle CSV …")
        from training.train_model import train
        train()
    else:
        print("✅ No-show model already trained, loading …")

    # Train peak model on synthetic data
    peak_model.train()
    print("✅ All models ready!")
    yield
    print("🛑 AI service shutting down")


# ---------- app ----------

app = FastAPI(
    title="Smart HMS AI Service",
    description="AI microservice — no-show prediction (real Kaggle data) & peak-hour forecasting",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "noshow_model_exists": os.path.exists(MODEL_PKL),
        "peak_model_trained": peak_model.is_trained,
    }


@app.post("/predict/noshow", response_model=NoshowOutput)
async def predict_noshow(req: NoshowInput):
    """Return no-show probability & risk level for a single appointment."""
    try:
        result = _predict_noshow(
            age=req.age,
            gender=req.gender,
            scholarship=req.scholarship,
            hipertension=req.hipertension,
            diabetes=req.diabetes,
            alcoholism=req.alcoholism,
            sms_received=req.sms_received,
            day_of_week=req.day_of_week,
            hour_of_day=req.hour_of_day,
        )
        return result
    except FileNotFoundError:
        raise HTTPException(status_code=503, detail="Model not trained yet. Restart the service to trigger training.")
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@app.post("/predict/peaks", response_model=PeakResponse)
async def predict_peaks(request: PeakRequest):
    """Predict peak hours and generate staffing recommendations."""
    historical_data = None
    if request.historical_data:
        historical_data = [
            {
                "hour": int(d.datetime.split("T")[1].split(":")[0]) if "T" in d.datetime else 9,
                "day_of_week": 1,
                "count": d.count,
            }
            for d in request.historical_data
        ]
    result = peak_model.predict(historical_data)
    return result
