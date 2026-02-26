import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, FileText } from 'lucide-react';
import type { MerchantData } from '@/lib/mockData';
import { getRevenueByCategory, getROASByTier } from '@/lib/attribution';
import { generateNarrative } from '@/lib/api';
import { detectAnomalies } from '@/lib/mockData';

interface WeeklyNarrativeProps {
  data: MerchantData[];
  model: string;
}

export function WeeklyNarrative({ data, model }: WeeklyNarrativeProps) {
  const [narrative, setNarrative] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const byCategory = getRevenueByCategory(data);
      const byTier = getROASByTier(data);

      const totalRevenue = data.reduce((s, d) => s + d.revenue, 0);
      const totalSpend = data.reduce((s, d) => s + d.spend, 0);
      const totalConversions = data.reduce((s, d) => s + d.purchases, 0);

      const kpis = {
        total_revenue: totalRevenue,
        overall_roas: totalRevenue / (totalSpend || 1),
        avg_cpa: totalSpend / (totalConversions || 1),
        total_conversions: totalConversions,
      };

      const top_merchants = byCategory.slice(0, 5).map(c => ({
        category: c.category,
        channel: 'Multi-channel',
        revenue: c.revenue,
        roas: byTier[0]?.roas || 4.0,
      }));

      const anomalies = detectAnomalies(data).map(a => ({
        category: a.category,
        channel: a.channel,
        drop_percent: a.dropPercent,
        probable_cause: a.probableCause,
      }));

      const res = await generateNarrative({
        model,
        kpis,
        top_merchants,
        anomalies,
      });

      setNarrative(res.narrative);
    } catch (err: any) {
      setError(err.message || 'Failed to generate narrative');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Weekly Performance Narrative</h3>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleGenerate}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 text-primary text-xs font-semibold hover:bg-primary/20 transition-colors disabled:opacity-50"
        >
          <Sparkles className="w-3 h-3" />
          {loading ? 'Generating...' : 'Generate AI Insights'}
        </motion.button>
      </div>

      <div className="p-5">
        {loading && (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-4 bg-secondary rounded animate-pulse" style={{ width: `${80 - i * 10}%` }} />
            ))}
          </div>
        )}
        {!loading && error && (
          <div className="text-destructive text-sm text-center py-4 px-6 bg-destructive/10 rounded-lg border border-destructive/20 mb-4">
            ⚠️ {error}
          </div>
        )}
        {!loading && !narrative && !error && (
          <p className="text-muted-foreground text-sm text-center py-8">
            Click "Generate AI Insights" to create a senior-analyst performance narrative.
          </p>
        )}
        {!loading && narrative && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="prose prose-invert prose-sm max-w-none text-sm leading-relaxed text-foreground/90"
          >
            {narrative.split('\n').map((line, i) => {
              if (line.startsWith('**') && line.endsWith('**')) {
                return <h4 key={i} className="text-primary text-sm font-bold mt-4 mb-2">{line.replace(/\*\*/g, '')}</h4>;
              }
              if (line.startsWith('- **')) {
                const parts = line.replace(/^- /, '');
                return <p key={i} className="ml-4 mb-2 text-foreground/80" dangerouslySetInnerHTML={{
                  __html: parts.replace(/\*\*(.*?)\*\*/g, '<strong class="text-foreground">$1</strong>')
                }} />;
              }
              if (line.startsWith('**')) {
                return <p key={i} className="mb-2 font-semibold text-foreground" dangerouslySetInnerHTML={{
                  __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                }} />;
              }
              if (line.trim() === '') return <br key={i} />;
              return <p key={i} className="mb-2 text-foreground/80">{line}</p>;
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
}
