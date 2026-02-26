from pydantic import BaseModel
from typing import List, Optional
from enum import Enum


class AttributionModelEnum(str, Enum):
    last_click = "last-click"
    first_click = "first-click"
    linear_decay = "linear-decay"


class ChannelTierEnum(str, Enum):
    T1 = "T1"
    T2 = "T2"
    T3 = "T3"


class CampaignTypeEnum(str, Enum):
    cashback = "cashback"
    coupon = "coupon"
    exclusive = "exclusive"


class EventTypeEnum(str, Enum):
    click = "click"
    add_to_cart = "add-to-cart"
    purchase = "purchase"


# ─── Event Stream ───────────────────────────────────────────────────────────

class StreamEvent(BaseModel):
    id: str
    type: EventTypeEnum
    timestamp: str
    category: str
    channel: str
    value: Optional[float] = None

    model_config = {"json_schema_extra": {
        "example": {
            "id": "1740000000000-abc12",
            "type": "purchase",
            "timestamp": "2026-02-26T00:00:00",
            "category": "Electronics",
            "channel": "Amazon India",
            "value": 4999.0
        }
    }}


class EventStats(BaseModel):
    total_clicks: int
    total_add_to_carts: int
    total_purchases: int
    total_revenue: float


class EventBatchResponse(BaseModel):
    events: List[StreamEvent]
    stats: EventStats


# ─── Merchant Data ──────────────────────────────────────────────────────────

class MerchantData(BaseModel):
    category: str
    channel: str
    channel_tier: ChannelTierEnum
    campaign_type: CampaignTypeEnum
    impressions: int
    clicks: int
    add_to_carts: int
    purchases: int
    revenue: float
    spend: float
    ctr: float
    conversion_rate: float
    roas: float
    cpa: float
    prev_week_conversions: int

    model_config = {"json_schema_extra": {
        "example": {
            "category": "Electronics",
            "channel": "Amazon India",
            "channel_tier": "T1",
            "campaign_type": "cashback",
            "impressions": 250000,
            "clicks": 7500,
            "add_to_carts": 900,
            "purchases": 180,
            "revenue": 540000.0,
            "spend": 135000.0,
            "ctr": 0.03,
            "conversion_rate": 0.20,
            "roas": 4.0,
            "cpa": 750.0,
            "prev_week_conversions": 160
        }
    }}


# ─── Attribution ────────────────────────────────────────────────────────────

class KPIs(BaseModel):
    total_revenue: float
    overall_roas: float
    avg_cpa: float
    total_conversions: int


class AttributionRequest(BaseModel):
    model: AttributionModelEnum

    model_config = {"json_schema_extra": {
        "example": {"model": "last-click"}
    }}


class AttributionResponse(BaseModel):
    model: AttributionModelEnum
    data: List[MerchantData]
    kpis: KPIs


class AttributionModelInfo(BaseModel):
    value: str
    label: str
    description: str


# ─── ROAS ───────────────────────────────────────────────────────────────────

class ROASTierSummary(BaseModel):
    tier: str
    label: str
    roas: float
    revenue: float
    spend: float


class ROASByCampaign(BaseModel):
    campaign_type: str
    roas: float
    revenue: float
    spend: float
    cpa: float


class ROASByCategoryItem(BaseModel):
    category: str
    revenue: float
    roas: float
    spend: float


class ROASResponse(BaseModel):
    by_tier: List[ROASTierSummary]
    by_campaign: List[ROASByCampaign]
    by_category: List[ROASByCategoryItem]
    attribution_model: str


class CustomROASRequest(BaseModel):
    revenue: float
    spend: float

    model_config = {"json_schema_extra": {
        "example": {"revenue": 540000, "spend": 135000}
    }}


class CustomROASResponse(BaseModel):
    roas: float
    interpretation: str


# ─── Anomaly Detection ──────────────────────────────────────────────────────

class AnomalyAlert(BaseModel):
    category: str
    channel: str
    drop_percent: float
    probable_cause: str
    current_conversions: int
    prev_conversions: int


class AnomalyResponse(BaseModel):
    alerts: List[AnomalyAlert]
    total_anomalies: int
    threshold_percent: float
    false_positive_rate_estimate: float


class AnomalyThresholdResponse(BaseModel):
    threshold_percent: float
    false_positive_rate_estimate: float
    description: str


# ─── Claude Narrative ───────────────────────────────────────────────────────

class TopMerchantItem(BaseModel):
    category: str
    channel: str
    revenue: float
    roas: float


class AnomalyItem(BaseModel):
    category: str
    channel: str
    drop_percent: float
    probable_cause: str


class NarrativeRequest(BaseModel):
    model: AttributionModelEnum
    kpis: KPIs
    top_merchants: List[TopMerchantItem]
    anomalies: List[AnomalyItem]

    model_config = {"json_schema_extra": {
        "example": {
            "model": "last-click",
            "kpis": {
                "total_revenue": 125000000,
                "overall_roas": 4.2,
                "avg_cpa": 850,
                "total_conversions": 45000
            },
            "top_merchants": [
                {"category": "Electronics", "channel": "Amazon India", "revenue": 25000000, "roas": 5.1}
            ],
            "anomalies": [
                {"category": "Travel", "channel": "Flipkart", "drop_percent": 32, "probable_cause": "Seasonal demand shift"}
            ]
        }
    }}


class NarrativeResponse(BaseModel):
    narrative: str
    model_used: str
    generated_at: str
    word_count: int


class PromptPreviewResponse(BaseModel):
    system_prompt: str
    user_prompt_template: str


# ─── Health ─────────────────────────────────────────────────────────────────

class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
