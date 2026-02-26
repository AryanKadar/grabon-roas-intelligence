"""
Attribution Engine Service
Generates mock merchant data (300 rows) and applies one of three attribution models:
  - last-click   : bottom-funnel credit (favours T1 — Amazon/Flipkart)
  - first-click  : top-funnel credit (favours T3 discovery channels)
  - linear-decay : even distribution with slight recency bias
"""

import random
from typing import List

from app.models.schemas import (
    MerchantData,
    ChannelTierEnum,
    CampaignTypeEnum,
    KPIs,
)

# ─── Constants ──────────────────────────────────────────────────────────────

MERCHANT_CATEGORIES = [
    "Electronics", "Fashion", "Food & Grocery", "Travel",
    "Health & Beauty", "Home & Living", "Entertainment",
    "Finance", "Education", "Auto & Transport",
]

CHANNEL_TIERS = {
    "T1": {"label": "Tier 1 — Amazon/Flipkart", "channels": ["Amazon India", "Flipkart"]},
    "T2": {"label": "Tier 2 — Mid-Market", "channels": ["Myntra", "Nykaa", "Swiggy", "Zomato"]},
    "T3": {"label": "Tier 3 — Long-Tail", "channels": ["LocalBazaar", "DealKart", "ShopClues", "SnapDeal"]},
}

CAMPAIGN_TYPES = ["cashback", "coupon", "exclusive"]

# Attribution multipliers per tier & campaign
_MULTIPLIERS = {
    "last-click": {
        "T1": 1.35, "T2": 0.90, "T3": 0.65,
        "campaign_bonus": {"cashback": 1.20},
    },
    "first-click": {
        "T1": 0.70, "T2": 1.05, "T3": 1.45,
        "campaign_bonus": {"exclusive": 1.15},
    },
    "linear-decay": {
        "T1": 1.10, "T2": 1.00, "T3": 0.85,
        "campaign_bonus": {},
    },
}


# ─── Mock Data Generation ────────────────────────────────────────────────────

def generate_mock_data() -> List[MerchantData]:
    """
    Generate 300 rows of mock merchant data:
    10 categories × 10 channels (across 3 tiers) × 3 campaign types
    """
    data: List[MerchantData] = []

    for category in MERCHANT_CATEGORIES:
        for tier, tier_info in CHANNEL_TIERS.items():
            for channel in tier_info["channels"]:
                for campaign in CAMPAIGN_TYPES:
                    impressions = random.randint(50_000, 500_000)
                    ctr = random.uniform(0.02, 0.04)
                    clicks = round(impressions * ctr)
                    add_to_cart_rate = random.uniform(0.08, 0.15)
                    add_to_carts = round(clicks * add_to_cart_rate)
                    conv_rate = random.uniform(0.15, 0.25)
                    purchases = round(add_to_carts * conv_rate)
                    avg_order_value = random.uniform(200.0, 5000.0)
                    revenue = round(purchases * avg_order_value, 2)
                    spend = round(revenue / random.uniform(2.0, 8.0), 2)
                    prev_week = round(purchases * random.uniform(0.7, 1.3))

                    data.append(MerchantData(
                        category=category,
                        channel=channel,
                        channel_tier=ChannelTierEnum(tier),
                        campaign_type=CampaignTypeEnum(campaign),
                        impressions=impressions,
                        clicks=clicks,
                        add_to_carts=add_to_carts,
                        purchases=purchases,
                        revenue=revenue,
                        spend=spend,
                        ctr=round(ctr, 4),
                        conversion_rate=round(conv_rate, 4),
                        roas=round(revenue / spend, 4) if spend > 0 else 0.0,
                        cpa=round(spend / purchases, 2) if purchases > 0 else 0.0,
                        prev_week_conversions=prev_week,
                    ))

    return data


# ─── Attribution Engine ──────────────────────────────────────────────────────

def apply_attribution_model(data: List[MerchantData], model: str) -> List[MerchantData]:
    """Apply the selected attribution model to adjust revenue & recalculate ROAS/CPA."""
    multipliers = _MULTIPLIERS.get(model, _MULTIPLIERS["last-click"])
    result: List[MerchantData] = []

    for d in data:
        tier_mult = multipliers.get(d.channel_tier.value, 1.0)
        campaign_bonus = multipliers["campaign_bonus"].get(d.campaign_type.value, 1.0)
        total_mult = tier_mult * campaign_bonus

        adj_revenue = round(d.revenue * total_mult, 2)
        adj_roas = round(adj_revenue / d.spend, 4) if d.spend > 0 else 0.0
        adj_cpa = round(d.spend / d.purchases, 2) if d.purchases > 0 else 0.0

        result.append(d.model_copy(update={
            "revenue": adj_revenue,
            "roas": adj_roas,
            "cpa": adj_cpa,
        }))

    return result


# ─── KPI Aggregation ────────────────────────────────────────────────────────

def compute_kpis(data: List[MerchantData]) -> KPIs:
    total_revenue = sum(d.revenue for d in data)
    total_spend = sum(d.spend for d in data)
    total_conversions = sum(d.purchases for d in data)

    return KPIs(
        total_revenue=round(total_revenue, 2),
        overall_roas=round(total_revenue / total_spend, 4) if total_spend > 0 else 0.0,
        avg_cpa=round(total_spend / total_conversions, 2) if total_conversions > 0 else 0.0,
        total_conversions=total_conversions,
    )


def get_revenue_by_category(data: List[MerchantData]) -> list[dict]:
    mapping: dict[str, float] = {}
    for d in data:
        mapping[d.category] = mapping.get(d.category, 0.0) + d.revenue
    return sorted(
        [{"category": cat, "revenue": round(rev, 2)} for cat, rev in mapping.items()],
        key=lambda x: x["revenue"],
        reverse=True,
    )


def get_roas_by_tier(data: List[MerchantData]) -> list[dict]:
    tiers = {"T1": "Amazon/Flipkart", "T2": "Mid-Market", "T3": "Long-Tail"}
    result = []
    for tier, label in tiers.items():
        tier_data = [d for d in data if d.channel_tier.value == tier]
        revenue = sum(d.revenue for d in tier_data)
        spend = sum(d.spend for d in tier_data)
        result.append({
            "tier": tier,
            "label": label,
            "roas": round(revenue / spend, 4) if spend > 0 else 0.0,
            "revenue": round(revenue, 2),
            "spend": round(spend, 2),
        })
    return result
