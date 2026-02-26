/**
 * API Service — GrabOn ROAS Intelligence Platform
 *
 * Handles all HTTP calls to the FastAPI backend at http://localhost:8000.
 * Uses the VITE_API_URL environment variable (set in Frontend/.env).
 */

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface NarrativeKPIs {
  total_revenue: number;
  overall_roas: number;
  avg_cpa: number;
  total_conversions: number;
}

export interface TopMerchantItem {
  category: string;
  channel: string;
  revenue: number;
  roas: number;
}

export interface AnomalyItem {
  category: string;
  channel: string;
  drop_percent: number;
  probable_cause: string;
}

export interface NarrativeRequest {
  model: string;
  kpis: NarrativeKPIs;
  top_merchants: TopMerchantItem[];
  anomalies: AnomalyItem[];
}

export interface NarrativeResponse {
  narrative: string;
  model_used: string;
  generated_at: string;
  word_count: number;
}

// ─── API Calls ────────────────────────────────────────────────────────────────

/**
 * Generate a weekly performance narrative via Claude AI.
 * Calls POST /api/narrative/generate
 */
export async function generateNarrative(request: NarrativeRequest): Promise<NarrativeResponse> {
  const response = await fetch(`${API_BASE}/api/narrative/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    let message = `Backend returned ${response.status}`;
    try {
      const err = await response.json();
      message = err.detail || message;
    } catch {
      // ignore JSON parse errors
    }
    throw new Error(message);
  }

  return response.json() as Promise<NarrativeResponse>;
}

/**
 * Health check — verify the backend is reachable.
 * Calls GET /api/health
 */
export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/api/health`, {
      signal: AbortSignal.timeout(3000),
    });
    return response.ok;
  } catch {
    return false;
  }
}
