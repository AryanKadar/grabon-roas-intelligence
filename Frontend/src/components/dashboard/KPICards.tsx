import { motion } from 'framer-motion';
import { TrendingUp, Target, DollarSign, ShoppingCart } from 'lucide-react';

interface KPICardsProps {
  totalRevenue: number;
  overallROAS: number;
  avgCPA: number;
  totalConversions: number;
}

const cards = [
  { key: 'totalRevenue', label: 'Total Revenue', icon: DollarSign, format: (v: number) => `₹${(v / 10000000).toFixed(2)}Cr`, accent: 'primary' },
  { key: 'overallROAS', label: 'Overall ROAS', icon: TrendingUp, format: (v: number) => `${v.toFixed(2)}x`, accent: 'accent' },
  { key: 'avgCPA', label: 'Avg CPA', icon: Target, format: (v: number) => `₹${Math.round(v).toLocaleString()}`, accent: 'warning' },
  { key: 'totalConversions', label: 'Total Conversions', icon: ShoppingCart, format: (v: number) => v.toLocaleString(), accent: 'primary' },
] as const;

const accentClasses: Record<string, string> = {
  primary: 'text-primary bg-primary/10 glow-cyan',
  accent: 'text-accent bg-accent/10 glow-emerald',
  warning: 'text-warning bg-warning/10',
};

export function KPICards(props: KPICardsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, i) => {
        const Icon = card.icon;
        const value = props[card.key];
        return (
          <motion.div
            key={card.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-card border border-border rounded-xl p-5 hover:border-primary/30 transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{card.label}</span>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${accentClasses[card.accent]}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground font-mono-data">{card.format(value)}</p>
          </motion.div>
        );
      })}
    </div>
  );
}
