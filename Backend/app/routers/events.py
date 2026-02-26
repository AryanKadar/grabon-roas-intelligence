"""
Router: Event Stream
Endpoints: /api/events/*
"""

from fastapi import APIRouter, Query

from app.models.schemas import EventBatchResponse
from app.services.event_simulator import (
    generate_stream_batch,
    aggregate_event_stats,
)

router = APIRouter()


@router.get(
    "/stream",
    response_model=EventBatchResponse,
    summary="Get live event batch",
    description=(
        "Returns a batch of 20 simulated real-time events (click / add-to-cart / purchase) "
        "across 10 merchant categories and 10 partner channels. "
        "Call repeatedly to simulate a live event stream."
    ),
)
def get_event_stream():
    events = generate_stream_batch(count=20)
    stats = aggregate_event_stats(events)
    return EventBatchResponse(events=events, stats=stats)


@router.get(
    "/generate-batch",
    response_model=EventBatchResponse,
    summary="Generate custom batch of events",
    description="Generate between 1 and 200 simulated events in a single request.",
)
def generate_event_batch(
    count: int = Query(default=20, ge=1, le=200, description="Number of events to generate"),
):
    events = generate_stream_batch(count=count)
    stats = aggregate_event_stats(events)
    return EventBatchResponse(events=events, stats=stats)


@router.get(
    "/stats",
    summary="Get aggregate event statistics",
    description="Returns click/cart/purchase/revenue totals for a fresh batch of 100 events.",
)
def get_event_stats():
    events = generate_stream_batch(count=100)
    stats = aggregate_event_stats(events)
    return stats
