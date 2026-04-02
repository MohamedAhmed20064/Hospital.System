import numpy as np
from typing import List, Dict, Optional
from collections import defaultdict
from app.utils import generate_synthetic_peak_data


class PeakModel:
    """Time-series baseline model for peak hour prediction using moving averages."""

    def __init__(self):
        self.hourly_averages: Dict[int, Dict[int, float]] = {}  # day -> hour -> avg_load
        self.is_trained = False

    def train(self, historical_data: Optional[List[Dict]] = None):
        """Train model on historical or synthetic data."""
        data = historical_data if historical_data else generate_synthetic_peak_data()

        # Aggregate by (day_of_week, hour)
        aggregated: Dict[int, Dict[int, List[int]]] = defaultdict(lambda: defaultdict(list))

        for entry in data:
            day = entry.get("day_of_week", 0)
            hour = entry["hour"]
            count = entry["count"]
            aggregated[day][hour].append(count)

        # Compute averages
        self.hourly_averages = {}
        for day, hours in aggregated.items():
            self.hourly_averages[day] = {}
            for hour, counts in hours.items():
                self.hourly_averages[day][hour] = float(np.mean(counts))

        self.is_trained = True
        total_entries = sum(len(h) for h in aggregated.values())
        print(f"[PeakModel] Trained on {total_entries} time slots across {len(aggregated)} days")

    def predict(self, historical_data: Optional[List[Dict]] = None) -> dict:
        """Predict peak hours and generate staffing recommendations."""
        if not self.is_trained or historical_data:
            self.train(historical_data)

        peaks = []
        for day in sorted(self.hourly_averages.keys()):
            for hour in sorted(self.hourly_averages[day].keys()):
                load = self.hourly_averages[day][hour]
                peaks.append({
                    "hour": hour,
                    "day_of_week": day,
                    "expected_load": round(load, 2),
                })

        # Sort by load descending to find top peaks
        sorted_peaks = sorted(peaks, key=lambda x: x["expected_load"], reverse=True)
        top_peak_hours = list(set(p["hour"] for p in sorted_peaks[:5]))

        max_load = sorted_peaks[0]["expected_load"] if sorted_peaks else 0
        avg_load = float(np.mean([p["expected_load"] for p in peaks])) if peaks else 0

        # Staffing recommendation
        recommended_doctors = max(1, int(np.ceil(max_load / 4)))  # 1 doctor per 4 patients/hour
        extra_staff = max(0, recommended_doctors - 2)  # Assuming 2 baseline doctors

        staffing = {
            "message": f"Peak expected load is {max_load:.1f} patients/hour. Average: {avg_load:.1f}/hour.",
            "peak_hours": sorted(top_peak_hours),
            "recommended_extra_staff": extra_staff,
            "recommended_total_doctors": recommended_doctors,
        }

        return {
            "peaks": peaks,
            "staffing_recommendation": staffing,
        }


# Singleton instance
peak_model = PeakModel()
