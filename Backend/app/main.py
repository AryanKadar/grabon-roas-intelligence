"""
GrabOn ROAS Intelligence Platform — FastAPI Application Entry Point

Runs on: http://0.0.0.0:8000
Swagger UI: http://localhost:8000/docs
ReDoc:      http://localhost:8000/redoc
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.models.schemas import HealthResponse
from app.routers import anomalies, attribution, events, narrative, roas

# ─── App Initialisation ──────────────────────────────────────────────────────

app = FastAPI(
    title="GrabOn ROAS Intelligence API",
    description="""
## Partner Attribution & ROAS Intelligence Platform (Rakuten-Ready)

A full-stack analytics API built for GrabOn's Rakuten partnership pitch.
Provides single-pane-of-glass visibility across **145 partner distribution channels** in India.

### Features
- 🔴 **Live Event Stream Simulation** — click / add-to-cart / purchase events across 10 merchant categories
- 📊 **3-Model Attribution Engine** — Last Click, First Click, Linear Position Decay
- 💰 **ROAS/CPA Calculator** — breakdowns by channel tier, campaign type, and merchant category
- 🚨 **Anomaly Detection** — WoW conversion drop alerts with probable cause analysis
- 🤖 **Azure OpenAI Narratives** — senior-analyst weekly performance reports via GPT-5-Chat

### Getting Started
1. Make sure `AZURE_OPENAI_API_KEY` and related config is set in `Backend/.env`
2. All endpoints are documented below with example requests/responses
3. Start with `GET /api/attribution/data` to see the mock merchant dataset
""",
    version=settings.app_version,
    docs_url="/docs",
    redoc_url="/redoc",
    contact={
        "name": "GrabOn Vibe Coder Challenge 2025",
        "url": "https://grabon.in",
    },
    license_info={
        "name": "Proprietary — GrabOn Confidential",
    },
)

# ─── CORS Middleware ─────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# ─── Register Routers ────────────────────────────────────────────────────────

app.include_router(events.router,      prefix="/api/events",      tags=["🔴 Event Stream"])
app.include_router(attribution.router, prefix="/api/attribution",  tags=["📊 Attribution"])
app.include_router(roas.router,        prefix="/api/roas",         tags=["💰 ROAS & CPA"])
app.include_router(anomalies.router,   prefix="/api/anomalies",    tags=["🚨 Anomaly Detection"])
app.include_router(narrative.router,   prefix="/api/narrative",    tags=["🤖 Azure OpenAI Narrative"])

# ─── Health Check ────────────────────────────────────────────────────────────

@app.get(
    "/api/health",
    response_model=HealthResponse,
    tags=["✅ Health"],
    summary="Backend health check",
    description="Returns service status. Use this to verify the backend is running before calling other endpoints.",
)
def health_check():
    return HealthResponse(
        status="ok",
        service=settings.app_name,
        version=settings.app_version,
    )


@app.get("/", include_in_schema=False)
def root():
    return {
        "message": "GrabOn ROAS Intelligence API is running.",
        "docs": "http://localhost:8000/docs",
        "health": "http://localhost:8000/api/health",
    }
