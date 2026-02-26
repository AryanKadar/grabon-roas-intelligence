"""
ROAS Calculator Service
Aggregates merchant data to produce ROAS and CPA breakdowns
by channel tier, campaign type, and merchant category.
"""

from typing import List

from app.models.schemas import (
    MerchantData,
    ROASTierSummary,
    ROASByCampaign,
    ROASByCategoryItem,
)


def get_roas_by_tier(data: List[MerchantData]) -> List[ROASTierSummary]:
    tier_labels = {
        "T1": "Tier 1 — Amazon/Flipkart",
        "T2": "Tier 2 — Mid-Market",
        "T3": "Tier 3 — Long-Tail",
    }
    result = []
    for tier, label in tier_labels.items():
        tier_data = [d for d in data if d.channel_tier.value == tier]
        if not tier_data:
            continue
        revenue = sum(d.revenue for d in tier_data)
        spend = sum(d.spend for d in tier_data)
        result.append(ROASTierSummary(
            tier=tier,
            label=label,
            roas=round(revenue / spend, 4) if spend > 0 else 0.0,
            revenue=round(revenue, 2),
            spend=round(spend, 2),
        ))
    return result


def get_roas_by_campaign(data: List[MerchantData]) -> List[ROASByCampaign]:
    result = []
    for campaign_type in ["cashback", "coupon", "exclusive"]:
        subset = [d for d in data if d.campaign_type.value == campaign_type]
        if not subset:
            continue
        revenue = sum(d.revenue for d in subset)
        spend = sum(d.spend for d in subset)
        purchases = sum(d.purchases for d in subset)
        result.append(ROASByCampaign(
            campaign_type=campaign_type,
            roas=round(revenue / spend, 4) if spend > 0 else 0.0,
            revenue=round(revenue, 2),
            spend=round(spend, 2),
            cpa=round(spend / purchases, 2) if purchases > 0 else 0.0,
        ))
    return result


def get_roas_by_category(data: List[MerchantData]) -> List[ROASByCategoryItem]:
    mapping: dict[str, dict] = {}
    for d in data:
        cat = d.category
        if cat not in mapping:
            mapping[cat] = {"revenue": 0.0, "spend": 0.0}
        mapping[cat]["revenue"] += d.revenue
        mapping[cat]["spend"] += d.spend

    result = []
    for cat, vals in mapping.items():
        rev = round(vals["revenue"], 2)
        spend = round(vals["spend"], 2)
        result.append(ROASByCategoryItem(
            category=cat,
            revenue=rev,
            roas=round(rev / spend, 4) if spend > 0 else 0.0,
            spend=spend,
        ))
    return sorted(result, key=lambda x: x.revenue, reverse=True)


def calculate_custom_roas(revenue: float, spend: float) -> dict:
    roas = round(revenue / spend, 4) if spend > 0 else 0.0
    if roas >= 5.0:
        interpretation = "Excellent — top decile performance. Channel is highly efficient."
    elif roas >= 3.0:
        interpretation = "Good — above average ROAS. Recommend maintaining spend level."
    elif roas >= 2.0:
        interpretation = "Average — break-even territory. Optimise creative and targeting."
    else:
        interpretation = "Below threshold — ROAS < 2.0 indicates budget inefficiency. Review channel."
    return {"roas": roas, "interpretation": interpretation}
