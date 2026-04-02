import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from app.utils import generate_synthetic_noshow_data, encode_specialty, get_risk_level


class NoshowModel:
    """Logistic Regression model for predicting appointment no-shows."""

    def __init__(self):
        self.model = LogisticRegression(random_state=42, max_iter=1000)
        self.scaler = StandardScaler()
        self.is_trained = False

    def train(self):
        """Train model on synthetic data. Can be retrained with real data later."""
        X, y = generate_synthetic_noshow_data(n_samples=2000)
        X_scaled = self.scaler.fit_transform(X)
        self.model.fit(X_scaled, y)
        self.is_trained = True

        # Log training metrics
        train_accuracy = self.model.score(X_scaled, y)
        print(f"[NoshowModel] Trained on {len(X)} samples, accuracy: {train_accuracy:.3f}")

    def predict(
        self,
        weekday: int,
        hour: int,
        patient_history_noshow_rate: float,
        doctor_specialty: str,
        lead_time_hours: float,
    ) -> dict:
        """Predict no-show probability for a single appointment."""
        if not self.is_trained:
            self.train()

        specialty_encoded = encode_specialty(doctor_specialty)
        features = np.array([[weekday, hour, patient_history_noshow_rate, specialty_encoded, lead_time_hours]])
        features_scaled = self.scaler.transform(features)

        probability = float(self.model.predict_proba(features_scaled)[0][1])
        risk_level = get_risk_level(probability)

        return {
            "noshow_probability": round(probability, 4),
            "risk_level": risk_level,
        }


# Singleton instance
noshow_model = NoshowModel()
