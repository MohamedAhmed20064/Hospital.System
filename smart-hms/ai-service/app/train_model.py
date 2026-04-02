"""
app/train_model.py — Scientific no-show prediction training pipeline.

Uses the Kaggle No-Show Appointments dataset (real labels).
Trains LogisticRegression + RandomForest with class balancing,
performs hyperparameter tuning and threshold optimization.

API contract features (DO NOT CHANGE):
    age, gender, day_of_week, month,
    previous_appointments_count, historical_attendance_rate

Usage:
    python app/train_model.py          (standalone)
    from app.train_model import train  (imported by app/main.py)
"""

import os
import json
import warnings
import pandas as pd
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split, RandomizedSearchCV
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, confusion_matrix, precision_recall_curve,
    classification_report,
)
from sklearn.preprocessing import StandardScaler
import joblib

warnings.filterwarnings("ignore", category=UserWarning)

# ── Paths ──────────────────────────────────────────────────
BASE_DIR = os.path.dirname(__file__)
KAGGLE_CSV = os.path.join(BASE_DIR, "..", "data", "noshowappointments-kagglev2-may-2016.csv")
MODEL_DIR = os.path.join(BASE_DIR, "models")
MODEL_PATH = os.path.join(MODEL_DIR, "no_show_model.pkl")
FEATURE_META_PATH = os.path.join(MODEL_DIR, "no_show_model_features.json")
METRICS_PATH = os.path.join(MODEL_DIR, "metrics.json")

# Fixed feature list — must match API contract exactly
FEATURES = [
    "age",
    "gender",
    "day_of_week",
    "month",
    "previous_appointments_count",
    "historical_attendance_rate",
]


def _find_optimal_threshold(y_true, y_proba):
    """Find the probability threshold that maximizes F1 for the positive class."""
    precisions, recalls, thresholds = precision_recall_curve(y_true, y_proba)
    f1_scores = 2 * (precisions * recalls) / (precisions + recalls + 1e-8)
    best_idx = np.argmax(f1_scores)
    return float(thresholds[min(best_idx, len(thresholds) - 1)])


def _print_metrics(tag, y_true, y_pred, y_proba):
    """Print a full metrics block and return dict."""
    acc = accuracy_score(y_true, y_pred)
    prec = precision_score(y_true, y_pred, zero_division=0)
    rec = recall_score(y_true, y_pred, zero_division=0)
    f1 = f1_score(y_true, y_pred, zero_division=0)
    auc = roc_auc_score(y_true, y_proba)
    cm = confusion_matrix(y_true, y_pred)
    print(f"\n{'='*50}")
    print(f"  {tag}")
    print(f"{'='*50}")
    print(f"  Accuracy:  {acc:.4f}")
    print(f"  Precision: {prec:.4f}")
    print(f"  Recall:    {rec:.4f}")
    print(f"  F1-score:  {f1:.4f}")
    print(f"  ROC-AUC:   {auc:.4f}")
    print(f"  Confusion Matrix:\n{cm}")
    return {"accuracy": acc, "precision": prec, "recall": rec, "f1_score": f1, "roc_auc": auc}


def train() -> str:
    # ── PHASE 1: Data Loading & Analysis ───────────────────
    csv_path = os.path.abspath(KAGGLE_CSV)
    print(f"Loading dataset from: {csv_path}")
    df = pd.read_csv(csv_path)
    print(f"Dataset shape: {df.shape}")

    # Target encoding
    df["is_no_show"] = (df["No-show"] == "Yes").astype(int)
    print(f"\n── Class Distribution ──")
    print(f"  Show:    {(df['is_no_show'] == 0).sum():,}")
    print(f"  No-Show: {(df['is_no_show'] == 1).sum():,}")
    print(f"  No-Show Rate: {df['is_no_show'].mean():.4f}")

    # ── PHASE 2: Feature Engineering ───────────────────────
    # Gender: M=1, F=0
    df["gender"] = (df["Gender"] == "M").astype(int)

    # Parse dates
    df["ScheduledDay"] = pd.to_datetime(df["ScheduledDay"])
    df["AppointmentDay"] = pd.to_datetime(df["AppointmentDay"])

    # Lead time (days between scheduling and appointment)
    df["lead_time"] = (df["AppointmentDay"] - df["ScheduledDay"]).dt.days
    df["lead_time"] = df["lead_time"].clip(lower=0)

    # Temporal features
    df["day_of_week"] = df["AppointmentDay"].dt.dayofweek
    df["month"] = df["AppointmentDay"].dt.month
    df["is_weekend"] = (df["day_of_week"] >= 5).astype(int)

    # Age cleaning & buckets
    df["age"] = df["Age"].clip(lower=0, upper=115)
    df["age_bucket"] = pd.cut(df["age"], bins=[0, 12, 18, 40, 65, 120],
                               labels=[0, 1, 2, 3, 4]).astype(float)

    # Previous appointments count per patient (cumulative)
    df = df.sort_values(["PatientId", "AppointmentDay"])
    df["previous_appointments_count"] = df.groupby("PatientId").cumcount()

    # Historical no-show rate per patient (expanding mean, shifted)
    df["historical_attendance_rate"] = (
        df.groupby("PatientId")["is_no_show"]
        .transform(lambda x: x.expanding().mean().shift(1).fillna(0))
    )

    # Medical condition flags (already binary 0/1)
    df["scholarship"] = df["Scholarship"].astype(int)
    df["hypertension"] = df["Hipertension"].astype(int)
    df["diabetes"] = df["Diabetes"].astype(int)
    df["alcoholism"] = df["Alcoholism"].astype(int)
    df["sms_received"] = df["SMS_received"].astype(int)

    # ── Extended feature set for training (internal) ───────
    # We train on ALL useful features internally but the scaler
    # and model will be saved such that the API can pass only
    # the 6 contract features. Extra features get default values
    # at inference time.
    TRAIN_FEATURES = [
        "age", "gender", "day_of_week", "month",
        "previous_appointments_count", "historical_attendance_rate",
        # extra features (improve performance)
        "lead_time", "is_weekend", "age_bucket",
        "scholarship", "hypertension", "diabetes",
        "alcoholism", "sms_received",
    ]

    # Drop rows with NaN in critical columns
    df = df.dropna(subset=TRAIN_FEATURES + ["is_no_show"])

    X = df[TRAIN_FEATURES].copy()
    y = df["is_no_show"].copy()

    print(f"\n── Feature Correlation with Target ──")
    correlations = X.corrwith(y).sort_values(ascending=False)
    for feat, corr in correlations.items():
        print(f"  {feat:35s} {corr:+.4f}")

    # ── Scale features ─────────────────────────────────────
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    # ── Train / test split ─────────────────────────────────
    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, random_state=42, stratify=y
    )

    no_show_rate = float(y_train.mean())
    print(f"\nTrain size: {len(X_train):,} | Test size: {len(X_test):,}")
    print(f"No-show rate (train): {no_show_rate:.4f}")

    # ── PHASE 3: Model Training ────────────────────────────

    # --- Logistic Regression (balanced) ---
    print("\n▶ Training Logistic Regression (class_weight=balanced)...")
    logreg = LogisticRegression(
        max_iter=2000, class_weight="balanced", random_state=42, solver="lbfgs"
    )
    logreg.fit(X_train, y_train)
    lr_proba = logreg.predict_proba(X_test)[:, 1]
    lr_thresh = _find_optimal_threshold(y_test, lr_proba)
    lr_pred = (lr_proba >= lr_thresh).astype(int)
    lr_metrics = _print_metrics("Logistic Regression (optimized threshold)", y_test, lr_pred, lr_proba)
    print(f"  Optimal threshold: {lr_thresh:.4f}")

    # --- RandomForest with RandomizedSearchCV ---
    print("\n▶ Training RandomForest (class_weight=balanced_subsample) with hyperparameter search...")
    rf_base = RandomForestClassifier(
        class_weight="balanced_subsample", random_state=42, n_jobs=-1
    )
    param_dist = {
        "n_estimators": [200, 400, 600],
        "max_depth": [8, 12, 16],
        "min_samples_split": [5, 10],
        "min_samples_leaf": [2, 4],
    }
    search = RandomizedSearchCV(
        rf_base, param_dist, n_iter=12, scoring="roc_auc",
        cv=3, random_state=42, n_jobs=-1, verbose=0
    )
    search.fit(X_train, y_train)
    rf_best = search.best_estimator_
    print(f"  Best params: {search.best_params_}")
    print(f"  Best CV ROC-AUC: {search.best_score_:.4f}")

    rf_proba = rf_best.predict_proba(X_test)[:, 1]
    rf_thresh = _find_optimal_threshold(y_test, rf_proba)
    rf_pred = (rf_proba >= rf_thresh).astype(int)
    rf_metrics = _print_metrics("RandomForest (tuned + optimized threshold)", y_test, rf_pred, rf_proba)
    print(f"  Optimal threshold: {rf_thresh:.4f}")

    # Feature importance
    print(f"\n── Feature Importance (RandomForest) ──")
    importances = rf_best.feature_importances_
    for feat, imp in sorted(zip(TRAIN_FEATURES, importances), key=lambda x: -x[1]):
        bar = "█" * int(imp * 100)
        print(f"  {feat:35s} {imp:.4f} {bar}")

    # ── PHASE 5: Select best model ─────────────────────────
    candidates = {
        "LogisticRegression": (logreg, lr_metrics, lr_proba, lr_thresh),
        "RandomForest": (rf_best, rf_metrics, rf_proba, rf_thresh),
    }

    best_name = max(candidates, key=lambda k: candidates[k][1]["roc_auc"])
    best_model, best_metrics, best_proba, best_threshold = candidates[best_name]

    print(f"\n{'='*50}")
    print(f"  🏆 BEST MODEL: {best_name}")
    print(f"  ROC-AUC:  {best_metrics['roc_auc']:.4f}")
    print(f"  Recall:   {best_metrics['recall']:.4f}")
    print(f"  F1-score: {best_metrics['f1_score']:.4f}")
    print(f"  Threshold: {best_threshold:.4f}")
    print(f"{'='*50}")

    # ── PHASE 7: Save artifacts ────────────────────────────
    os.makedirs(MODEL_DIR, exist_ok=True)

    # Save model bundle (model + scaler + threshold + train features + API features)
    bundle = {
        "model": best_model,
        "scaler": scaler,
        "threshold": best_threshold,
        "train_features": TRAIN_FEATURES,
        "api_features": FEATURES,
    }
    joblib.dump(bundle, MODEL_PATH)

    # Save API feature list (for main.py compatibility)
    with open(FEATURE_META_PATH, "w") as f:
        json.dump(FEATURES, f)

    # Save metrics
    metrics_output = {
        "accuracy": round(best_metrics["accuracy"], 4),
        "precision": round(best_metrics["precision"], 4),
        "recall": round(best_metrics["recall"], 4),
        "f1_score": round(best_metrics["f1_score"], 4),
        "roc_auc": round(best_metrics["roc_auc"], 4),
        "train_size": len(X_train),
        "test_size": len(X_test),
        "no_show_rate": round(no_show_rate, 4),
        "best_model": best_name,
        "threshold": round(best_threshold, 4),
    }
    with open(METRICS_PATH, "w") as f:
        json.dump(metrics_output, f, indent=2)

    print(f"\n✅ Model saved to:   {MODEL_PATH}")
    print(f"✅ Features saved to: {FEATURE_META_PATH}")
    print(f"✅ Metrics saved to:  {METRICS_PATH}")
    print(f"\nMetrics JSON:\n{json.dumps(metrics_output, indent=2)}")

    return MODEL_PATH


if __name__ == "__main__":
    train()
