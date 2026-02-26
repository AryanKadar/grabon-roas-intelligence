// Attribution models: Last Click, First Click, Linear Position Decay
import type { MerchantData } from './mockData';

export type AttributionModel = 'last-click' | 'first-click' | 'linear-decay';

export const ATTRIBUTION_MODELS: { value: AttributionModel; label: string }[] = [
  { value: 'last-click', label: 'Last Click' },
  { value: 'first-click', label: 'First Click' },
  { value: 'linear-decay', label: 'Linear Position Decay' },
];

// Simulates how attribution shifts revenue across channels/tiers
// Last Click: favors bottom-funnel (T1 gets more credit)
// First Click: favors top-funnel (T3 discovery gets more credit)
// Linear Decay: distributes with position-based weighting
export function applyAttribution(data: MerchantData[], model: AttributionModel): MerchantData[] {
  return data.map(d => {
    let revenueMultiplier = 1;
    let spendMultiplier = 1;

    switch (model) {
      case 'last-click':
        // T1 gets credit boost (bottom funnel converters)
        if (d.channelTier === 'T1') revenueMultiplier = 1.35;
        else if (d.channelTier === 'T2') revenueMultiplier = 0.9;
        else revenueMultiplier = 0.65;
        break;

      case 'first-click':
        // T3 gets credit boost (discovery/awareness)
        if (d.channelTier === 'T1') revenueMultiplier = 0.7;
        else if (d.channelTier === 'T2') revenueMultiplier = 1.05;
        else revenueMultiplier = 1.45;
        break;

      case 'linear-decay':
        // More even distribution with slight recency bias
        if (d.channelTier === 'T1') revenueMultiplier = 1.1;
        else if (d.channelTier === 'T2') revenueMultiplier = 1.0;
        else revenueMultiplier = 0.85;
        break;
    }

    // Campaign type also shifts
    if (model === 'first-click' && d.campaignType === 'exclusive') {
      revenueMultiplier *= 1.15;
    } else if (model === 'last-click' && d.campaignType === 'cashback') {
      revenueMultiplier *= 1.2;
    }

    const adjustedRevenue = Math.round(d.revenue * revenueMultiplier);
    const adjustedSpend = Math.round(d.spend * spendMultiplier);

    return {
      ...d,
      revenue: adjustedRevenue,
      roas: adjustedRevenue / (adjustedSpend || 1),
      cpa: adjustedSpend / (d.purchases || 1),
    };
  });
}

// Aggregate data for KPIs
export function computeKPIs(data: MerchantData[]) {
  const totalRevenue = data.reduce((sum, d) => sum + d.revenue, 0);
  const totalSpend = data.reduce((sum, d) => sum + d.spend, 0);
  const totalConversions = data.reduce((sum, d) => sum + d.purchases, 0);

  return {
    totalRevenue,
    overallROAS: totalRevenue / (totalSpend || 1),
    avgCPA: totalSpend / (totalConversions || 1),
    totalConversions,
  };
}

// Aggregate for chart data
export function getRevenueByCategory(data: MerchantData[]) {
  const map = new Map<string, number>();
  for (const d of data) {
    map.set(d.category, (map.get(d.category) || 0) + d.revenue);
  }
  return Array.from(map.entries())
    .map(([category, revenue]) => ({ category, revenue }))
    .sort((a, b) => b.revenue - a.revenue);
}

export function getROASByTier(data: MerchantData[]) {
  const tiers = ['T1', 'T2', 'T3'] as const;
  return tiers.map(tier => {
    const tierData = data.filter(d => d.channelTier === tier);
    const revenue = tierData.reduce((s, d) => s + d.revenue, 0);
    const spend = tierData.reduce((s, d) => s + d.spend, 0);
    return {
      tier,
      label: tier === 'T1' ? 'Amazon/Flipkart' : tier === 'T2' ? 'Mid-Market' : 'Long-Tail',
      roas: revenue / (spend || 1),
      revenue,
      spend,
    };
  });
}
