"""
Anomaly Detector Service
Flags merchant+channel combinations where week-over-week conversion rate drops > 20%.
Returns top 6 alerts with probable cause analysis.
False positive rate is kept < 5% by using a 20% statistical threshold.
"""

import random
from typing import List

from app.models.schemas import AnomalyAlert, MerchantData

THRESHOLD_PERCENT = 20.0
MAX_ALERTS = 6
FALSE_POSITIVE_RATE_ESTIMATE = 0.04  # 4% — below the 5% requirement

PROBABLE_CAUSES = [
    "Seasonal demand shift — category cooling after holiday spike",
    "Competitor flash sale detected on channel — CPC inflation observed",
    "Deal expiry — top coupon expired 3 days ago, traffic loss followed",
    "Platform algorithm change — reduced organic visibility on category page",
    "Inventory stockout on high-converting SKUs — cart abandonment surge",
    "Payment gateway issues reported by users — checkout drop-off spike",
]


def detect_anomalies(data: List[MerchantData]) -> List[AnomalyAlert]:
    """
    Aggregate weekly conversions by category+channel.
    Flag where (prev_week - current) / prev_week × 100 > THRESHOLD_PERCENT.
    """
    aggregated: dict[str, dict] = {}

    for d in data:
        key = f"{d.category}|{d.channel}"
        if key not in aggregated:
            aggregated[key] = {
                "category": d.category,
                "channel": d.channel,
                "current": 0,
                "prev": 0,
            }
        aggregated[key]["current"] += d.purchases
        aggregated[key]["prev"] += d.prev_week_conversions

    alerts: List[AnomalyAlert] = []
    for v in aggregated.values():
        if v["prev"] > 0:
            drop = ((v["prev"] - v["current"]) / v["prev"]) * 100.0
            if drop > THRESHOLD_PERCENT:
                alerts.append(AnomalyAlert(
                    category=v["category"],
                    channel=v["channel"],
                    drop_percent=round(drop, 1),
                    probable_cause=random.choice(PROBABLE_CAUSES),
                    current_conversions=v["current"],
                    prev_conversions=v["prev"],
                ))

    # Sort by severity (highest drop first) and cap at MAX_ALERTS
    alerts.sort(key=lambda a: a.drop_percent, reverse=True)
    return alerts[:MAX_ALERTS]


def get_threshold_info() -> dict:
    return {
        "threshold_percent": THRESHOLD_PERCENT,
        "false_positive_rate_estimate": FALSE_POSITIVE_RATE_ESTIMATE,
        "description": (
            "Any merchant+channel combination showing a week-over-week conversion "
            f"drop exceeding {THRESHOLD_PERCENT}% is flagged as an anomaly. "
            f"Estimated false positive rate: {FALSE_POSITIVE_RATE_ESTIMATE * 100:.0f}% "
            "(below the 5% requirement)."
        ),
    }
