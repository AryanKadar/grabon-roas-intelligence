"""
Router: Azure OpenAI Narrative
Endpoints: /api/narrative/*
"""

from fastapi import APIRouter, HTTPException

from app.models.schemas import (
    NarrativeRequest,
    NarrativeResponse,
    PromptPreviewResponse,
)
from app.services.openai_service import generate_narrative, get_prompt_preview

router = APIRouter()


@router.post(
    "/generate",
    response_model=NarrativeResponse,
    summary="Generate weekly performance narrative via Azure OpenAI",
    description=(
        "Sends the current week's KPIs, top merchant segments, and anomaly alerts "
        "to Azure OpenAI (gpt-5-chat) to generate a structured senior-analyst "
        "weekly performance narrative for the Rakuten partnership review. "
        "Requires a valid AZURE_OPENAI_API_KEY and endpoint vars in Backend/.env."
    ),
)
def generate_weekly_narrative(request: NarrativeRequest):
    try:
        result = generate_narrative(
            model=request.model.value,
            kpis=request.kpis.model_dump(),
            top_merchants=[m.model_dump() for m in request.top_merchants],
            anomalies=[a.model_dump() for a in request.anomalies],
        )
        return NarrativeResponse(**result)
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Azure OpenAI Error: {str(exc)}. "
                   "Ensure AZURE_OPENAI_API_KEY and other vars are set correctly in Backend/.env.",
        ) from exc


@router.get(
    "/prompt-preview",
    response_model=PromptPreviewResponse,
    summary="Preview the Azure OpenAI prompt template",
    description=(
        "Returns the system prompt and a sample user prompt for debugging. "
        "Useful for verifying prompt quality without consuming API credits."
    ),
)
def preview_prompt():
    preview = get_prompt_preview()
    return PromptPreviewResponse(**preview)
