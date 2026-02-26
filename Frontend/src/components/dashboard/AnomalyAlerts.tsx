import { motion } from 'framer-motion';
import { AlertTriangle, TrendingDown } from 'lucide-react';
import type { AnomalyAlert } from '@/lib/mockData';

interface AnomalyAlertsProps {
  alerts: AnomalyAlert[];
}

export function AnomalyAlerts({ alerts }: AnomalyAlertsProps) {
  if (alerts.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-6 text-center">
        <p className="text-accent text-sm">✓ No anomalies detected this week</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-destructive" />
        <h3 className="text-sm font-semibold text-foreground">Anomaly Alerts</h3>
        <span className="text-xs text-destructive bg-destructive/10 px-2 py-0.5 rounded-full">{alerts.length} flagged</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {alerts.map((alert, i) => (
          <motion.div
            key={`${alert.category}-${alert.channel}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-destructive/5 border border-destructive/20 rounded-xl p-4 hover:border-destructive/40 transition-colors glow-red"
          >
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="text-sm font-semibold text-foreground">{alert.category}</p>
                <p className="text-xs text-muted-foreground">{alert.channel}</p>
              </div>
              <div className="flex items-center gap-1 text-destructive">
                <TrendingDown className="w-3 h-3" />
                <span className="text-sm font-bold font-mono-data">-{alert.dropPercent}%</span>
              </div>
            </div>
            <div className="text-xs text-muted-foreground mb-2 font-mono-data">
              {alert.prevConv.toLocaleString()} → {alert.currentConv.toLocaleString()} conv
            </div>
            <p className="text-xs text-destructive/80 leading-relaxed">
              <span className="font-medium">Probable cause:</span> {alert.probableCause}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
