"""
Router: Attribution
Endpoints: /api/attribution/*
"""

from typing import List

from fastapi import APIRouter

from app.models.schemas import (
    AttributionModelEnum,
    AttributionModelInfo,
    AttributionRequest,
    AttributionResponse,
    MerchantData,
)
from app.services.attribution_engine import (
    apply_attribution_model,
    compute_kpis,
    generate_mock_data,
)

router = APIRouter()


@router.get(
    "/data",
    response_model=List[MerchantData],
    summary="Get fresh mock merchant data",
    description=(
        "Returns 300 rows of statistically realistic merchant data "
        "(10 categories × 10 channels × 3 campaign types) with NO attribution applied. "
        "CTR: 2-4%, Checkout Conversion: 15-25%."
    ),
)
def get_merchant_data():
    return generate_mock_data()


@router.post(
    "/compute",
    response_model=AttributionResponse,
    summary="Apply attribution model",
    description=(
        "Generates fresh mock merchant data and applies the selected attribution model. "
        "Revenue is redistributed across channel tiers based on the model's credit rules. "
        "Returns adjusted data + KPI aggregates (total revenue, ROAS, CPA, conversions)."
    ),
)
def compute_attribution(request: AttributionRequest):
    raw_data = generate_mock_data()
    attributed_data = apply_attribution_model(raw_data, request.model.value)
    kpis = compute_kpis(attributed_data)
    return AttributionResponse(
        model=request.model,
        data=attributed_data,
        kpis=kpis,
    )


@router.get(
    "/models",
    response_model=List[AttributionModelInfo],
    summary="List all attribution models",
    description="Returns descriptions of all 3 supported attribution models.",
)
def list_attribution_models():
    return [
        AttributionModelInfo(
            value="last-click",
            label="Last Click",
            description=(
                "100% credit to the last touchpoint before conversion. "
                "Favours bottom-funnel channels (T1 — Amazon/Flipkart). "
                "T1 gets 1.35× revenue boost; T3 gets 0.65×. "
                "Best for measuring direct-response campaigns."
            ),
        ),
        AttributionModelInfo(
            value="first-click",
            label="First Click",
            description=(
                "100% credit to the first touchpoint in the customer journey. "
                "Favours top-funnel discovery channels (T3 — Long-Tail). "
                "T3 gets 1.45× revenue boost; T1 gets 0.70×. "
                "Best for measuring brand awareness and discovery spend."
            ),
        ),
        AttributionModelInfo(
            value="linear-decay",
            label="Linear Position Decay",
            description=(
                "Distributes credit across all touchpoints with recency bias. "
                "T1 gets 1.10×, T2 gets 1.00×, T3 gets 0.85×. "
                "Best for understanding the full customer journey and balanced optimisation."
            ),
        ),
    ]
