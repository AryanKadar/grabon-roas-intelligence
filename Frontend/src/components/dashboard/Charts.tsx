import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import type { MerchantData } from '@/lib/mockData';
import { getRevenueByCategory, getROASByTier } from '@/lib/attribution';

interface ChartsProps {
  data: MerchantData[];
}

const COLORS = ['#00f5ff', '#00e68a', '#0099ff', '#ff6b6b', '#ffa726', '#ab47bc', '#26c6da', '#66bb6a', '#ef5350', '#42a5f5'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-xl">
      <p className="text-xs text-muted-foreground mb-1">{label || payload[0]?.name}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} className="text-xs font-mono-data text-foreground">
          {p.name}: {typeof p.value === 'number' ? (p.value > 100000 ? `₹${(p.value / 100000).toFixed(1)}L` : p.value.toFixed(2)) : p.value}
        </p>
      ))}
    </div>
  );
};

export function RevenueByCategory({ data }: ChartsProps) {
  const chartData = getRevenueByCategory(data).map(d => ({
    ...d,
    revenue: Math.round(d.revenue / 100000), // in Lakhs
  }));

  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <h3 className="text-sm font-semibold text-foreground mb-4">Revenue by Category (₹ Lakhs)</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
          <XAxis dataKey="category" tick={{ fontSize: 10, fill: 'hsl(0 0% 55%)' }} angle={-30} textAnchor="end" height={60} />
          <YAxis tick={{ fontSize: 10, fill: 'hsl(0 0% 55%)' }} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="revenue" fill="hsl(183 100% 50%)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ROASByTier({ data }: ChartsProps) {
  const chartData = getROASByTier(data);

  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <h3 className="text-sm font-semibold text-foreground mb-4">ROAS by Channel Tier</h3>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="roas"
            nameKey="label"
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={4}
            stroke="none"
          >
            {chartData.map((_, i) => (
              <Cell key={i} fill={COLORS[i]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex justify-center gap-4 mt-2">
        {chartData.map((d, i) => (
          <div key={d.tier} className="flex items-center gap-1.5 text-xs">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
            <span className="text-muted-foreground">{d.label}: </span>
            <span className="text-foreground font-mono-data">{d.roas.toFixed(2)}x</span>
          </div>
        ))}
      </div>
    </div>
  );
}
