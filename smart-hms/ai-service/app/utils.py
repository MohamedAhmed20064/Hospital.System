import numpy as np
from typing import Dict, List


SPECIALTY_ENCODING: Dict[str, int] = {
    "General Medicine": 0,
    "Cardiology": 1,
    "Orthopedics": 2,
    "Pediatrics": 3,
    "Dermatology": 4,
    "Neurology": 5,
    "Ophthalmology": 6,
    "ENT": 7,
    "Psychiatry": 8,
    "Gynecology": 9,
}


def encode_specialty(specialty: str) -> int:
    """Encode doctor specialty as integer. Unknown specialties default to 0."""
    return SPECIALTY_ENCODING.get(specialty, 0)


def get_risk_level(probability: float) -> str:
    """Classify no-show probability into risk levels."""
    if probability < 0.2:
        return "low"
    elif probability < 0.5:
        return "medium"
    else:
        return "high"


def generate_synthetic_noshow_data(n_samples: int = 1000) -> tuple:
    """
    Generate synthetic training data for no-show prediction.
    Features: weekday, hour, noshow_history_rate, specialty_encoded, lead_time_hours
    """
    rng = np.random.RandomState(42)

    weekday = rng.randint(0, 7, n_samples)
    hour = rng.randint(7, 20, n_samples)
    noshow_rate = rng.beta(2, 8, n_samples)  # Most patients have low no-show rates
    specialty = rng.randint(0, len(SPECIALTY_ENCODING), n_samples)
    lead_time = rng.exponential(48, n_samples)  # Hours until appointment

    X = np.column_stack([weekday, hour, noshow_rate, specialty, lead_time])

    # Generate labels based on realistic patterns
    base_prob = 0.1
    prob = base_prob + (
        0.15 * noshow_rate  # Higher history -> higher no-show
        + 0.05 * (weekday == 1).astype(float)  # Mondays slightly higher
        + 0.03 * ((hour < 9) | (hour > 16)).astype(float)  # Early/late hours
        + 0.02 * (lead_time > 72).astype(float) * 0.1  # Long lead time
        + rng.normal(0, 0.05, n_samples)  # Noise
    )
    prob = np.clip(prob, 0, 1)
    y = (rng.random(n_samples) < prob).astype(int)

    return X, y


def generate_synthetic_peak_data() -> List[Dict]:
    """Generate synthetic hourly appointment data for peak prediction."""
    rng = np.random.RandomState(42)
    data = []

    for day in range(7):
        for hour in range(7, 20):
            # Create realistic load patterns
            base_load = 3
            if 9 <= hour <= 11:
                base_load = 8  # Morning peak
            elif 13 <= hour <= 15:
                base_load = 6  # Afternoon peak
            elif hour == 12:
                base_load = 4  # Lunch dip

            # Weekend reduction
            if day in [0, 6]:  # Sunday, Saturday
                base_load = int(base_load * 0.3)

            load = max(0, int(base_load + rng.normal(0, 1.5)))
            data.append({"hour": hour, "day_of_week": day, "count": load})

    return data
