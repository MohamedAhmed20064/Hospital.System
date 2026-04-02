"""
predict.py — Load the persisted model and return no-show probability + risk level.
"""

import os
import joblib
import numpy as np
import pandas as pd

MODEL_DIR = os.path.join(os.path.dirname(__file__), "..", "models")
MODEL_PATH = os.path.join(MODEL_DIR, "noshow_model.pkl")
META_PATH = os.path.join(MODEL_DIR, "model_meta.pkl")

_model = None
_features = None


def _load():
    global _model, _features
    if _model is None:
        _model = joblib.load(MODEL_PATH)
        meta = joblib.load(META_PATH)
        _features = meta["features"]
    return _model, _features


def risk_level(probability: float) -> str:
    if probability < 0.25:
        return "low"
    elif probability < 0.55:
        return "medium"
    return "high"


def predict_noshow(
    age: int = 30,
    gender: int = 0,
    scholarship: int = 0,
    hipertension: int = 0,
    diabetes: int = 0,
    alcoholism: int = 0,
    sms_received: int = 0,
    day_of_week: int = 2,
    hour_of_day: int = 10,
) -> dict:
    """
    Return
    ------
    {"probability": float, "risk_level": "low"|"medium"|"high"}
    """
    model, features = _load()

    row = {
        "Age": age,
        "Gender": gender,
        "Scholarship": scholarship,
        "Hipertension": hipertension,
        "Diabetes": diabetes,
        "Alcoholism": alcoholism,
        "SMS_received": sms_received,
        "day_of_week": day_of_week,
        "hour_of_day": hour_of_day,
    }

    X = pd.DataFrame([row], columns=features)
    proba = float(model.predict_proba(X)[0][1])

    return {
        "probability": round(proba, 4),
        "risk_level": risk_level(proba),
    }


if __name__ == "__main__":
    result = predict_noshow(age=50, gender=1, sms_received=1)
    print(result)
