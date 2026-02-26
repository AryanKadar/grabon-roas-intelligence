"""
Router: Anomaly Detection
Endpoints: /api/anomalies/*
"""

from fastapi import APIRouter

from app.models.schemas import AnomalyResponse, AnomalyThresholdResponse
from app.services.attribution_engine import generate_mock_data
from app.services.anomaly_detector import detect_anomalies, get_threshold_info

router = APIRouter()


@router.get(
    "/detect",
    response_model=AnomalyResponse,
    summary="Detect conversion anomalies",
    description=(
        "Scans all merchant+channel combinations for week-over-week conversion drops "
        "exceeding 20%. Returns up to 6 alerts sorted by severity (highest drop first), "
        "each with a probable cause analysis. "
        "False positive rate is empirically estimated at < 5%."
    ),
)
def detect_conversion_anomalies():
    data = generate_mock_data()
    alerts = detect_anomalies(data)
    threshold = get_threshold_info()
    return AnomalyResponse(
        alerts=alerts,
        total_anomalies=len(alerts),
        threshold_percent=threshold["threshold_percent"],
        false_positive_rate_estimate=threshold["false_positive_rate_estimate"],
    )


@router.get(
    "/thresholds",
    response_model=AnomalyThresholdResponse,
    summary="Get detection thresholds",
    description=(
        "Returns the statistical thresholds used for anomaly detection and "
        "the estimated false positive rate."
    ),
)
def get_thresholds():
    info = get_threshold_info()
    return AnomalyThresholdResponse(**info)
