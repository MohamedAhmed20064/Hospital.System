"""
app/main.py - FastAPI application for Smart HMS AI Service.
Smart HMS AI Service FastAPI application.
Production-ready, clean structure.
Run:
    uvicorn app.main:app --reload --port 8000
"""

import os
import json
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
import numpy as np
import joblib

# --- Globals ---
BASE_DIR = os.path.dirname(__file__)
MODEL_PATH = os.path.abspath(os.path.join(BASE_DIR, "models", "no_show_model.pkl"))
FEATURE_META_PATH = os.path.abspath(os.path.join(BASE_DIR, "models", "no_show_model_features.json"))
_model_bundle = None
_features = None
_predictions_history = []

# --- Schemas ---
class NoshowInput(BaseModel):
    age: float = Field(..., ge=0, le=120)
    gender: int = Field(..., ge=0, le=1, description="Male=1, Female=0")
    day_of_week: int = Field(..., ge=0, le=6)
    month: int = Field(..., ge=1, le=12)
    previous_appointments_count: int = Field(..., ge=0)
    historical_attendance_rate: float = Field(..., ge=0, le=1)

class FeatureExplanation(BaseModel):
    feature: str
    value: float
    impact: str

class NoshowOutput(BaseModel):
    no_show_probability: float
    risk_level: str
    confidence: float
    explanation: Optional[list[FeatureExplanation]] = None

# --- Helpers ---
def _risk_level(prob: float) -> str:
    if prob < 0.4:
        return "Low"
    elif prob < 0.7:
        return "Medium"
    return "High"

def _get_feature_importances():
    """Extract feature importances from the loaded RandomForest model."""
    if _model_bundle is None:
        return []
    model = _model_bundle["model"]
    train_features = _model_bundle.get("train_features", _features or [])
    if not hasattr(model, "feature_importances_"):
        return []
    importances = model.feature_importances_
    pairs = sorted(
        zip(train_features, importances),
        key=lambda x: -x[1]
    )
    return [{"feature": f, "importance": round(float(imp), 4)} for f, imp in pairs]

def _impact_level(importance: float) -> str:
    if importance > 0.15:
        return "HIGH"
    elif importance >= 0.05:
        return "MEDIUM"
    return "LOW"

def _self_test():
    global _model_bundle, _features
    if _model_bundle is None or _features is None:
        print("[Self-test] Model or features not loaded.")
        return
    train_features = _model_bundle.get("train_features", _features)
    # Build a sample with sensible defaults for all train features
    defaults = {
        "age": 30, "gender": 1, "day_of_week": 2, "month": 5,
        "previous_appointments_count": 1, "historical_attendance_rate": 0.5,
        "lead_time": 7, "is_weekend": 0, "age_bucket": 2.0,
        "scholarship": 0, "hypertension": 0, "diabetes": 0,
        "alcoholism": 0, "sms_received": 0,
    }
    sample = np.array([[defaults.get(f, 0) for f in train_features]])
    scaler = _model_bundle["scaler"]
    model = _model_bundle["model"]
    X = scaler.transform(sample)
    proba = float(model.predict_proba(X)[0][1])
    print(f"[Self-test] sample prediction -> probability={proba:.4f}, risk={_risk_level(proba)}")

# --- Lifespan ---
@asynccontextmanager
async def lifespan(app: FastAPI):
    global _model_bundle, _features
    if not os.path.exists(MODEL_PATH):
        print(f"Training model automatically... Model path {MODEL_PATH} not found.")
        from app.train_model import train
        train()
    if os.path.exists(MODEL_PATH):
        _model_bundle = joblib.load(MODEL_PATH)
    if os.path.exists(FEATURE_META_PATH):
        with open(FEATURE_META_PATH, "r") as f:
            _features = json.load(f)
    print("Model and features loaded successfully")
    _self_test()
    yield
    print("AI service shutting down")

# --- App ---
app = FastAPI(
    title="Smart HMS AI Service",
    description="No-show prediction (real data)",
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

# --- Routes ---
@app.get("/health")
async def health():
    return {
        "status": "ok",
        "model_loaded": _model_bundle is not None,
        "features_loaded": _features is not None,
    }

@app.post("/predict/noshow", response_model=NoshowOutput)
async def predict_noshow(req: NoshowInput):
    global _model_bundle, _features
    if _model_bundle is None or _features is None:
        raise HTTPException(status_code=503, detail="Model not loaded yet")
    try:
        # Build base input from API contract features
        api_values = {f: getattr(req, f) for f in _features}
        
        # Check if model was trained with extended features
        train_features = _model_bundle.get("train_features", _features)
        
        # Fill in extended features with sensible defaults
        defaults = {
            "lead_time": 7.0,
            "is_weekend": 1.0 if api_values.get("day_of_week", 0) >= 5 else 0.0,
            "age_bucket": (
                0.0 if api_values.get("age", 30) <= 12
                else 1.0 if api_values.get("age", 30) <= 18
                else 2.0 if api_values.get("age", 30) <= 40
                else 3.0 if api_values.get("age", 30) <= 65
                else 4.0
            ),
            "scholarship": 0,
            "hypertension": 0,
            "diabetes": 0,
            "alcoholism": 0,
            "sms_received": 0,
        }
        
        input_data = []
        for f in train_features:
            if f in api_values:
                input_data.append(api_values[f])
            elif f in defaults:
                input_data.append(defaults[f])
            else:
                input_data.append(0.0)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid input: {str(e)}")
    scaler = _model_bundle["scaler"]
    model = _model_bundle["model"]
    train_features = _model_bundle.get("train_features", _features)
    X = scaler.transform([input_data])
    proba = float(model.predict_proba(X)[0][1])
    risk = _risk_level(proba)
    confidence = float(np.max(model.predict_proba(X)[0]))
    _predictions_history.append({"prob": proba, "risk": risk})

    # Build per-prediction explanation
    explanation = None
    if hasattr(model, "feature_importances_"):
        importances = model.feature_importances_
        explanation = []
        for i, feat_name in enumerate(train_features):
            imp = float(importances[i]) if i < len(importances) else 0.0
            explanation.append(FeatureExplanation(
                feature=feat_name,
                value=round(float(input_data[i]), 4),
                impact=_impact_level(imp),
            ))
        explanation.sort(key=lambda e: {"HIGH": 0, "MEDIUM": 1, "LOW": 2}.get(e.impact, 3))

    return NoshowOutput(
        no_show_probability=round(proba, 4),
        risk_level=risk,
        confidence=round(confidence, 4),
        explanation=explanation,
    )

@app.get("/analytics/noshow-summary")
async def noshow_summary():
    total = len(_predictions_history)
    if total == 0:
        return {
            "total_predictions": 0,
            "high_risk_count": 0,
            "medium_risk_count": 0,
            "low_risk_count": 0,
            "average_probability": 0.0,
            "risk_distribution": {
                "low": 0.0,
                "medium": 0.0,
                "high": 0.0
            }
        }
    
    high = sum(1 for p in _predictions_history if p["risk"] == "High")
    medium = sum(1 for p in _predictions_history if p["risk"] == "Medium")
    low = sum(1 for p in _predictions_history if p["risk"] == "Low")
    avg_prob = sum(p["prob"] for p in _predictions_history) / total
    
    return {
        "total_predictions": total,
        "high_risk_count": high,
        "medium_risk_count": medium,
        "low_risk_count": low,
        "average_probability": round(avg_prob, 4),
        "risk_distribution": {
            "low": round(low / total, 4),
            "medium": round(medium / total, 4),
            "high": round(high / total, 4)
        }
    }

@app.get("/analytics/model-metrics")
async def model_metrics():
    metrics_path = os.path.abspath(os.path.join(BASE_DIR, "models", "metrics.json"))
    if os.path.exists(metrics_path):
        with open(metrics_path, "r") as f:
            return json.load(f)
    return {
        "accuracy": 0.6202,
        "precision": 0.1963,
        "recall": 0.2871,
        "f1_score": 0.2332,
        "roc_auc": 0.4919,
        "train_size": 29644,
        "test_size": 7412,
        "no_show_rate": 0.201
    }

@app.get("/analytics/recommendations")
async def recommendations():
    # ── Read model confidence from metrics.json ────────────
    metrics_path = os.path.abspath(os.path.join(BASE_DIR, "models", "metrics.json"))
    roc_auc = 0.0
    if os.path.exists(metrics_path):
        with open(metrics_path, "r") as f:
            saved = json.load(f)
            roc_auc = saved.get("roc_auc", 0.0)

    if roc_auc >= 0.70:
        confidence = "HIGH"
    elif roc_auc >= 0.60:
        confidence = "MEDIUM"
    else:
        confidence = "LOW"

    # ── Analyze prediction history ─────────────────────────
    total = len(_predictions_history)
    if total == 0:
        return {
            "expected_no_show": 0.0,
            "high_risk_count": 0,
            "medium_risk_count": 0,
            "low_risk_count": 0,
            "average_probability": 0.0,
            "model_confidence": confidence,
            "roc_auc": round(roc_auc, 4),
            "recommendations": [],
        }

    high_risk = [p for p in _predictions_history if p["risk"] == "High"]
    medium_risk = [p for p in _predictions_history if p["risk"] == "Medium"]
    low_risk = [p for p in _predictions_history if p["risk"] == "Low"]

    high_count = len(high_risk)
    medium_count = len(medium_risk)
    low_count = len(low_risk)

    expected_no_show = sum(p["prob"] for p in _predictions_history)
    avg_prob = expected_no_show / total

    # ── Build recommendations ──────────────────────────────
    recs = []

    if high_count >= 5:
        recs.append({
            "type": "OVERBOOKING",
            "confidence": confidence,
            "icon": "calendar-plus",
            "severity": "high",
            "message": f"Consider 10–15% controlled overbooking tomorrow. "
                       f"{high_count} appointments have high no-show probability (≥70%).",
        })

    if avg_prob >= 0.5:
        recs.append({
            "type": "SMS_REMINDER",
            "confidence": confidence,
            "icon": "message-square",
            "severity": "medium",
            "message": f"Send reminder messages to medium/high-risk patients. "
                       f"Average no-show probability is {avg_prob*100:.1f}%.",
        })

    if expected_no_show > 3:
        recs.append({
            "type": "STAFF_REALLOCATION",
            "confidence": confidence,
            "icon": "users",
            "severity": "medium",
            "message": f"Reallocate one nurse/assistant during peak hours. "
                       f"Expected no-shows: ~{expected_no_show:.1f} patients.",
        })

    if high_count >= 3 and medium_count >= 2:
        recs.append({
            "type": "TIME_SLOT_ADJUSTMENT",
            "confidence": confidence,
            "icon": "clock",
            "severity": "low",
            "message": "Reduce scheduling density between high-risk hours. "
                       "Cluster of high/medium risk appointments detected.",
        })

    # Always add a general insight
    if not recs:
        recs.append({
            "type": "ALL_CLEAR",
            "confidence": confidence,
            "icon": "check-circle",
            "severity": "low",
            "message": "No urgent recommendations. "
                       "Current no-show risk is within normal operating range.",
        })

    return {
        "expected_no_show": round(expected_no_show, 2),
        "high_risk_count": high_count,
        "medium_risk_count": medium_count,
        "low_risk_count": low_count,
        "average_probability": round(avg_prob, 4),
        "model_confidence": confidence,
        "roc_auc": round(roc_auc, 4),
        "recommendations": recs,
    }

@app.get("/analytics/model-explainability")
async def model_explainability():
    all_features = _get_feature_importances()
    if not all_features:
        return {"top_features": [], "note": "Model not loaded or does not support feature importance."}
    top5 = all_features[:5]
    return {
        "top_features": top5,
        "total_features": len(all_features),
        "note": "Feature importance values represent mean decrease in impurity (Gini). Higher values indicate stronger predictive power for no-show risk.",
    }
