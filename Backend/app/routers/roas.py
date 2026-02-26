"""
Router: ROAS & CPA
Endpoints: /api/roas/*
"""

from fastapi import APIRouter, Query

from app.models.schemas import (
    CustomROASRequest,
    CustomROASResponse,
    ROASResponse,
)
from app.services.attribution_engine import (
    apply_attribution_model,
    generate_mock_data,
)
from app.services.roas_calculator import (
    calculate_custom_roas,
    get_roas_by_campaign,
    get_roas_by_category,
    get_roas_by_tier,
)

router = APIRouter()


@router.get(
    "/summary",
    response_model=ROASResponse,
    summary="Full ROAS summary",
    description=(
        "Returns ROAS and CPA breakdown by channel tier, campaign type, and merchant category. "
        "Pass `model` query param to apply a specific attribution model before calculating."
    ),
)
def get_roas_summary(
    model: str = Query(
        default="last-click",
        description="Attribution model to apply: last-click | first-click | linear-decay",
    )
):
    data = apply_attribution_model(generate_mock_data(), model)
    return ROASResponse(
        by_tier=get_roas_by_tier(data),
        by_campaign=get_roas_by_campaign(data),
        by_category=get_roas_by_category(data),
        attribution_model=model,
    )


@router.get(
    "/by-tier",
    summary="ROAS by channel tier",
    description="Returns ROAS aggregated for T1 (Amazon/Flipkart), T2 (Mid-Market), and T3 (Long-Tail).",
)
def get_roas_tier(
    model: str = Query(default="last-click", description="Attribution model")
):
    data = apply_attribution_model(generate_mock_data(), model)
    return get_roas_by_tier(data)


@router.get(
    "/by-campaign",
    summary="ROAS by campaign type",
    description="Returns ROAS and CPA per campaign type: cashback, coupon, exclusive.",
)
def get_roas_campaign(
    model: str = Query(default="last-click", description="Attribution model")
):
    data = apply_attribution_model(generate_mock_data(), model)
    return get_roas_by_campaign(data)


@router.get(
    "/by-category",
    summary="Revenue & ROAS by merchant category",
    description="Returns revenue and ROAS for all 10 merchant categories, sorted by revenue descending.",
)
def get_roas_category(
    model: str = Query(default="last-click", description="Attribution model")
):
    data = apply_attribution_model(generate_mock_data(), model)
    return get_roas_by_category(data)


@router.post(
    "/calculate",
    response_model=CustomROASResponse,
    summary="Custom ROAS calculation",
    description="Calculate ROAS from custom revenue and spend values, with interpretation.",
)
def calculate_roas(request: CustomROASRequest):
    result = calculate_custom_roas(request.revenue, request.spend)
    return CustomROASResponse(**result)
