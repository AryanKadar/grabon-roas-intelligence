import { useState, useMemo, useCallback } from 'react';
import { generateMockData, detectAnomalies } from '@/lib/mockData';
import { applyAttribution, computeKPIs, type AttributionModel } from '@/lib/attribution';
import { useEventSimulator } from '@/hooks/useEventSimulator';
import { Navbar } from '@/components/dashboard/Navbar';
import { EventStream } from '@/components/dashboard/EventStream';
import { KPICards } from '@/components/dashboard/KPICards';
import { AttributionToggle } from '@/components/dashboard/AttributionToggle';
import { ROASGrid } from '@/components/dashboard/ROASGrid';
import { AnomalyAlerts } from '@/components/dashboard/AnomalyAlerts';
import { WeeklyNarrative } from '@/components/dashboard/WeeklyNarrative';
import { RevenueByCategory, ROASByTier } from '@/components/dashboard/Charts';

const baseData = generateMockData();

const Index = () => {
  const [model, setModel] = useState<AttributionModel>('last-click');
  const { events, isRunning, toggle, stats } = useEventSimulator();

  const data = useMemo(() => applyAttribution(baseData, model), [model]);
  const kpis = useMemo(() => computeKPIs(data), [data]);
  const anomalies = useMemo(() => detectAnomalies(data), [data]);

  const handleExport = useCallback(() => {
    const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>GrabOn ROAS Report</title>
<style>
body{font-family:Inter,system-ui,sans-serif;background:#050505;color:#f2f2f2;padding:40px;max-width:1200px;margin:0 auto}
h1{color:#00f5ff;font-size:24px}h2{color:#00e68a;font-size:18px;margin-top:32px}
.kpi-row{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin:24px 0}
.kpi{background:#111;border:1px solid #222;border-radius:12px;padding:20px}
.kpi .label{color:#888;font-size:12px;text-transform:uppercase}.kpi .value{font-size:28px;font-weight:bold;margin-top:8px}
table{width:100%;border-collapse:collapse;margin:16px 0;font-size:13px}
th{text-align:left;padding:10px 12px;background:#1a1a1a;color:#888;font-size:11px;text-transform:uppercase}
td{padding:10px 12px;border-top:1px solid #1a1a1a}
.alert{background:#1a0505;border:1px solid #ff4444;border-radius:12px;padding:16px;margin:8px 0}
p{line-height:1.7;color:#ccc}strong{color:#f2f2f2}
</style></head><body>
<h1>GrabOn ROAS Intelligence — Rakuten Ready</h1>
<p>Attribution Model: <strong>${model}</strong> | Generated: ${new Date().toLocaleString()}</p>
<div class="kpi-row">
<div class="kpi"><div class="label">Total Revenue</div><div class="value">₹${(kpis.totalRevenue / 10000000).toFixed(2)}Cr</div></div>
<div class="kpi"><div class="label">Overall ROAS</div><div class="value">${kpis.overallROAS.toFixed(2)}x</div></div>
<div class="kpi"><div class="label">Avg CPA</div><div class="value">₹${Math.round(kpis.avgCPA).toLocaleString()}</div></div>
<div class="kpi"><div class="label">Total Conversions</div><div class="value">${kpis.totalConversions.toLocaleString()}</div></div>
</div>
<h2>Anomaly Alerts</h2>
${anomalies.map(a => `<div class="alert"><strong>${a.category}</strong> — ${a.channel}: <span style="color:#ff4444">-${a.dropPercent}%</span> WoW<br><small>${a.probableCause}</small></div>`).join('')}
<h2>Top Performing Segments</h2>
<table><tr><th>Category</th><th>Channel</th><th>Revenue</th><th>ROAS</th><th>CPA</th></tr>
${data.sort((a, b) => b.revenue - a.revenue).slice(0, 15).map(d => `<tr><td>${d.category}</td><td>${d.channel}</td><td>₹${(d.revenue / 100000).toFixed(1)}L</td><td>${d.roas.toFixed(2)}x</td><td>₹${Math.round(d.cpa)}</td></tr>`).join('')}
</table></body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `grabon-roas-report-${new Date().toISOString().slice(0, 10)}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }, [model, kpis, anomalies, data]);

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <Navbar onExport={handleExport} />
      <div className="flex flex-1 overflow-hidden">
        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <KPICards {...kpis} />

          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="text-lg font-semibold text-foreground">Attribution Analysis</h2>
            <AttributionToggle value={model} onChange={setModel} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <RevenueByCategory data={data} />
            <ROASByTier data={data} />
          </div>

          <ROASGrid data={data} />

          <AnomalyAlerts alerts={anomalies} />

          <WeeklyNarrative data={data} model={model} />
        </main>

        {/* Live event stream sidebar */}
        <EventStream events={events} isRunning={isRunning} onToggle={toggle} stats={stats} />
      </div>
    </div>
  );
};

export default Index;
