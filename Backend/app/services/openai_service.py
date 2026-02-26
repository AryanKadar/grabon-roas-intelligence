"""
OpenAI Service
Integrates with the Azure OpenAI API to generate structured
weekly performance narratives for the GrabOn ROAS Intelligence Platform.

Deployment: gpt-5-chat
"""

from datetime import datetime, timezone
from typing import Any

from openai import AzureOpenAI

from app.config import settings

SYSTEM_PROMPT = """You are a senior performance marketing analyst at GrabOn, India's leading cashback and coupon platform.

You write structured weekly performance reports for the Rakuten partnership team.
Your reports are:
- Data-backed and specific (always cite numbers, channel names, categories)
- Insightful (never just summarise — always explain WHY a metric changed)
- Actionable (end with exactly ONE concrete recommendation with a projected outcome)
- Professional (tone suitable for a Rakuten executive audience)

Format your response in plain readable text with these 4 sections:
1. **Executive Summary** (2-3 sentences)
2. **Top Performing Segments** (specific data-backed bullet points)
3. **Underdelivered Channels** (what underperformed and probable causes)
4. **🎯 Actionable Recommendation** (one specific action with projected ROAS improvement)

Never write generic platitudes. Every sentence must contain a specific data point."""


def _format_inr(value: float) -> str:
    """Format a float as Indian Rupee notation (Cr / L)."""
    if value >= 10_000_000:
        return f"₹{value / 10_000_000:.2f} Cr"
    elif value >= 100_000:
        return f"₹{value / 100_000:.1f} L"
    else:
        return f"₹{value:,.0f}"


def build_prompt(
    model: str,
    kpis: dict[str, Any],
    top_merchants: list[dict[str, Any]],
    anomalies: list[dict[str, Any]],
) -> str:
    """Build the user prompt with live performance data."""
    top_lines = "\n".join(
        f"  • {m.get('category', 'N/A')} on {m.get('channel', 'N/A')}: "
        f"Revenue {_format_inr(m.get('revenue', 0))}, "
        f"ROAS {m.get('roas', 0):.2f}x"
        for m in top_merchants[:5]
    ) or "  • No merchant data available"

    anomaly_lines = "\n".join(
        f"  • {a.get('category', 'N/A')} on {a.get('channel', 'N/A')}: "
        f"-{a.get('drop_percent', 0):.1f}% WoW | Cause: {a.get('probable_cause', 'Unknown')}"
        for a in anomalies[:6]
    ) or "  • No anomalies detected this week"

    return f"""Here is the current week's performance data for GrabOn's 145-partner network:

**Attribution Model Active:** {model.replace("-", " ").title()}
**Week Ending:** {datetime.now(timezone.utc).strftime("%d %B %Y")}

**Key Performance Indicators:**
  • Total Revenue: {_format_inr(kpis.get('total_revenue', 0))}
  • Overall ROAS: {kpis.get('overall_roas', 0):.2f}x
  • Average CPA: {_format_inr(kpis.get('avg_cpa', 0))}
  • Total Conversions: {kpis.get('total_conversions', 0):,}

**Top 5 Performing Segments:**
{top_lines}

**Anomaly Alerts (WoW conversion drops > 20%):**
{anomaly_lines}

Generate the structured weekly performance narrative. Remember: be specific, cite the numbers above, and end with exactly ONE actionable recommendation that includes a projected ROAS improvement."""


def generate_narrative(
    model: str,
    kpis: dict[str, Any],
    top_merchants: list[dict[str, Any]],
    anomalies: list[dict[str, Any]],
) -> dict[str, Any]:
    """
    Call the Azure OpenAI API and return the narrative along with metadata.
    Returns a dict with: narrative, model_used, generated_at, word_count.
    """
    
    client = AzureOpenAI(
        api_key=settings.azure_openai_api_key,
        api_version=settings.azure_openai_api_version,
        azure_endpoint=settings.azure_openai_api_base,
    )

    user_prompt = build_prompt(model, kpis, top_merchants, anomalies)

    response = client.chat.completions.create(
        model=settings.azure_openai_deployment_name,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt}
        ],
        max_tokens=1024,
        temperature=0.7,
    )

    narrative_text = response.choices[0].message.content or ""
    word_count = len(narrative_text.split())

    return {
        "narrative": narrative_text,
        "model_used": settings.azure_openai_deployment_name,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "word_count": word_count,
    }


def get_prompt_preview() -> dict[str, str]:
    """Return the prompt template for debugging purposes."""
    return {
        "system_prompt": SYSTEM_PROMPT,
        "user_prompt_template": build_prompt(
            model="last-click",
            kpis={"total_revenue": 125_000_000, "overall_roas": 4.2, "avg_cpa": 850, "total_conversions": 45000},
            top_merchants=[
                {"category": "Electronics", "channel": "Amazon India", "revenue": 25_000_000, "roas": 5.1}
            ],
            anomalies=[
                {"category": "Travel", "channel": "Flipkart", "drop_percent": 32, "probable_cause": "Seasonal demand shift"}
            ],
        ),
    }
