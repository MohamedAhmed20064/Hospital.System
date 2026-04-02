from pydantic import BaseModel, Field
from typing import List, Optional
from enum import Enum


class RiskLevel(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"


class NoshowRequest(BaseModel):
    weekday: int = Field(..., ge=0, le=6, description="Day of week: 0=Sunday, 6=Saturday")
    hour: int = Field(..., ge=0, le=23, description="Hour of appointment (0-23)")
    patient_history_noshow_rate: float = Field(
        ..., ge=0.0, le=1.0, description="Patient's historical no-show rate"
    )
    doctor_specialty: str = Field(..., description="Doctor's specialty")
    lead_time_hours: float = Field(..., ge=0, description="Hours until appointment")


class NoshowResponse(BaseModel):
    noshow_probability: float
    risk_level: RiskLevel


class HistoricalDataPoint(BaseModel):
    datetime: str
    count: int


class PeakRequest(BaseModel):
    historical_data: List[HistoricalDataPoint] = Field(
        default=[], description="Historical hourly appointment counts"
    )
    from_date: Optional[str] = None
    to_date: Optional[str] = None


class PeakHour(BaseModel):
    hour: int
    day_of_week: int
    expected_load: float


class StaffingRecommendation(BaseModel):
    message: str
    peak_hours: List[int]
    recommended_extra_staff: int
    recommended_total_doctors: int


class PeakResponse(BaseModel):
    peaks: List[PeakHour]
    staffing_recommendation: StaffingRecommendation
