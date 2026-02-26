"""
Event Simulator Service
Generates statistically realistic click / add-to-cart / purchase events
for 10 merchant categories across 10 partner channels.

Weights:
  click       → 65%
  add-to-cart → 23%
  purchase    → 12%
"""

import random
import uuid
from datetime import datetime
from typing import List

from app.models.schemas import StreamEvent, EventStats, EventTypeEnum

MERCHANT_CATEGORIES = [
    "Electronics", "Fashion", "Food & Grocery", "Travel",
    "Health & Beauty", "Home & Living", "Entertainment",
    "Finance", "Education", "Auto & Transport",
]

ALL_CHANNELS = [
    "Amazon India", "Flipkart",           # T1
    "Myntra", "Nykaa", "Swiggy", "Zomato",  # T2
    "LocalBazaar", "DealKart", "ShopClues", "SnapDeal",  # T3
]


def _event_type_and_value() -> tuple[str, float | None]:
    """Return (event_type, value) following the probability weights."""
    r = random.random()
    if r < 0.65:
        return "click", None
    elif r < 0.88:
        return "add-to-cart", None
    else:
        value = round(random.uniform(150.0, 8000.0), 2)
        return "purchase", value


def generate_single_event() -> StreamEvent:
    """Generate one random live stream event."""
    category = random.choice(MERCHANT_CATEGORIES)
    channel = random.choice(ALL_CHANNELS)
    event_type, value = _event_type_and_value()

    return StreamEvent(
        id=f"{int(datetime.utcnow().timestamp() * 1000)}-{uuid.uuid4().hex[:5]}",
        type=EventTypeEnum(event_type),
        timestamp=datetime.utcnow().isoformat(),
        category=category,
        channel=channel,
        value=value,
    )


def generate_stream_batch(count: int = 20) -> List[StreamEvent]:
    """Generate a batch of N events."""
    return [generate_single_event() for _ in range(count)]


def aggregate_event_stats(events: List[StreamEvent]) -> EventStats:
    """Aggregate a list of events into summary stats."""
    total_clicks = sum(1 for e in events if e.type == EventTypeEnum.click)
    total_carts = sum(1 for e in events if e.type == EventTypeEnum.add_to_cart)
    total_purchases = sum(1 for e in events if e.type == EventTypeEnum.purchase)
    total_revenue = sum(e.value or 0.0 for e in events if e.type == EventTypeEnum.purchase)

    return EventStats(
        total_clicks=total_clicks,
        total_add_to_carts=total_carts,
        total_purchases=total_purchases,
        total_revenue=round(total_revenue, 2),
    )
