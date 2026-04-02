"""
train_model.py — Train a RandomForestClassifier on the Kaggle no-show dataset
and persist the model + feature list to ai-service/models/.
"""

import os
import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, roc_auc_score

from training.preprocess import load_and_preprocess

MODEL_DIR = os.path.join(os.path.dirname(__file__), "..", "models")
MODEL_PATH = os.path.join(MODEL_DIR, "noshow_model.pkl")
META_PATH = os.path.join(MODEL_DIR, "model_meta.pkl")


def train(test_size: float = 0.2, random_state: int = 42):
    print("📦 Loading & preprocessing data …")
    X, y = load_and_preprocess()

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, random_state=random_state, stratify=y
    )

    print(f"   Train size: {len(X_train)}  |  Test size: {len(X_test)}")
    print(f"   No-show rate (train): {y_train.mean():.3f}")

    clf = RandomForestClassifier(
        n_estimators=200,
        max_depth=12,
        min_samples_split=10,
        min_samples_leaf=5,
        class_weight="balanced",
        random_state=random_state,
        n_jobs=-1,
    )

    print("🏋️  Training RandomForestClassifier …")
    clf.fit(X_train, y_train)

    # ---- evaluation ----
    y_pred = clf.predict(X_test)
    y_proba = clf.predict_proba(X_test)[:, 1]

    print("\n📊 Classification Report (test set):")
    print(classification_report(y_test, y_pred, target_names=["Show", "No-Show"]))
    print(f"   ROC-AUC: {roc_auc_score(y_test, y_proba):.4f}")

    # ---- feature importance ----
    importances = dict(zip(X.columns.tolist(), clf.feature_importances_))
    print("\n🔑 Feature importances:")
    for feat, imp in sorted(importances.items(), key=lambda x: -x[1]):
        print(f"   {feat:20s} {imp:.4f}")

    # ---- persist ----
    os.makedirs(MODEL_DIR, exist_ok=True)

    joblib.dump(clf, MODEL_PATH)
    joblib.dump({"features": X.columns.tolist()}, META_PATH)

    print(f"\n✅ Model saved  → {MODEL_PATH}")
    print(f"✅ Meta saved   → {META_PATH}")


if __name__ == "__main__":
    train()
