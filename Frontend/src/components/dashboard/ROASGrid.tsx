import { useState, useMemo } from 'react';
import type { MerchantData, ChannelTier, CampaignType } from '@/lib/mockData';
import { MERCHANT_CATEGORIES, CAMPAIGN_TYPES } from '@/lib/mockData';

interface ROASGridProps {
  data: MerchantData[];
}

export function ROASGrid({ data }: ROASGridProps) {
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterTier, setFilterTier] = useState<string>('all');
  const [filterCampaign, setFilterCampaign] = useState<string>('all');

  const aggregated = useMemo(() => {
    let filtered = data;
    if (filterCategory !== 'all') filtered = filtered.filter(d => d.category === filterCategory);
    if (filterTier !== 'all') filtered = filtered.filter(d => d.channelTier === filterTier);
    if (filterCampaign !== 'all') filtered = filtered.filter(d => d.campaignType === filterCampaign);

    // Aggregate by category + channel
    const map = new Map<string, { category: string; channel: string; tier: ChannelTier; campaign: CampaignType; revenue: number; spend: number; conversions: number }>();
    for (const d of filtered) {
      const key = `${d.category}|${d.channel}|${d.campaignType}`;
      const existing = map.get(key) || { category: d.category, channel: d.channel, tier: d.channelTier, campaign: d.campaignType, revenue: 0, spend: 0, conversions: 0 };
      existing.revenue += d.revenue;
      existing.spend += d.spend;
      existing.conversions += d.purchases;
      map.set(key, existing);
    }

    return Array.from(map.values())
      .map(d => ({
        ...d,
        roas: d.revenue / (d.spend || 1),
        cpa: d.spend / (d.conversions || 1),
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 20);
  }, [data, filterCategory, filterTier, filterCampaign]);

  const selectClass = "bg-secondary border-border text-foreground text-xs rounded-lg px-3 py-1.5 focus:ring-1 focus:ring-primary outline-none";

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="p-4 border-b border-border flex flex-wrap items-center gap-3">
        <h3 className="text-sm font-semibold text-foreground mr-auto">ROAS / CPA Grid</h3>
        <select className={selectClass} value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
          <option value="all">All Categories</option>
          {MERCHANT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className={selectClass} value={filterTier} onChange={e => setFilterTier(e.target.value)}>
          <option value="all">All Tiers</option>
          <option value="T1">T1 — Amazon/Flipkart</option>
          <option value="T2">T2 — Mid-Market</option>
          <option value="T3">T3 — Long-Tail</option>
        </select>
        <select className={selectClass} value={filterCampaign} onChange={e => setFilterCampaign(e.target.value)}>
          <option value="all">All Campaigns</option>
          {CAMPAIGN_TYPES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-secondary/50">
              {['Category', 'Channel', 'Tier', 'Campaign', 'Revenue', 'Spend', 'ROAS', 'CPA', 'Conversions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-muted-foreground font-medium uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {aggregated.map((row, i) => (
              <tr key={i} className="border-t border-border/50 hover:bg-secondary/30 transition-colors">
                <td className="px-4 py-3 text-foreground font-medium">{row.category}</td>
                <td className="px-4 py-3 text-muted-foreground">{row.channel}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                    row.tier === 'T1' ? 'bg-primary/20 text-primary' :
                    row.tier === 'T2' ? 'bg-warning/20 text-warning' :
                    'bg-secondary text-muted-foreground'
                  }`}>{row.tier}</span>
                </td>
                <td className="px-4 py-3 text-muted-foreground capitalize">{row.campaign}</td>
                <td className="px-4 py-3 text-foreground font-mono-data">₹{(row.revenue / 100000).toFixed(1)}L</td>
                <td className="px-4 py-3 text-muted-foreground font-mono-data">₹{(row.spend / 100000).toFixed(1)}L</td>
                <td className="px-4 py-3 font-mono-data">
                  <span className={row.roas >= 4 ? 'text-accent' : row.roas >= 2 ? 'text-foreground' : 'text-destructive'}>
                    {row.roas.toFixed(2)}x
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground font-mono-data">₹{Math.round(row.cpa).toLocaleString()}</td>
                <td className="px-4 py-3 text-foreground font-mono-data">{row.conversions.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
