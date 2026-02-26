import { motion, AnimatePresence } from 'framer-motion';
import type { StreamEvent } from '@/lib/mockData';

interface EventStreamProps {
  events: StreamEvent[];
  isRunning: boolean;
  onToggle: () => void;
  stats: { clicks: number; addToCarts: number; purchases: number };
}

const typeConfig = {
  'click': { color: 'text-muted-foreground', bg: 'bg-secondary', icon: '🖱' },
  'add-to-cart': { color: 'text-warning', bg: 'bg-warning/10', icon: '🛒' },
  'purchase': { color: 'text-accent', bg: 'bg-accent/10', icon: '💰' },
};

export function EventStream({ events, isRunning, onToggle, stats }: EventStreamProps) {
  return (
    <aside className="w-80 border-l border-border bg-card/50 flex flex-col h-full overflow-hidden shrink-0 hidden lg:flex">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isRunning ? 'bg-accent animate-pulse-cyan' : 'bg-muted-foreground'}`} />
            <h2 className="text-sm font-semibold text-foreground">Live Event Stream</h2>
          </div>
          <button
            onClick={onToggle}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
              isRunning
                ? 'bg-destructive/20 text-destructive hover:bg-destructive/30'
                : 'bg-accent/20 text-accent hover:bg-accent/30'
            }`}
          >
            {isRunning ? 'Stop' : 'Start'}
          </button>
        </div>
        <div className="flex gap-3 text-xs font-mono-data">
          <span className="text-muted-foreground">🖱 {stats.clicks}</span>
          <span className="text-warning">🛒 {stats.addToCarts}</span>
          <span className="text-accent">💰 {stats.purchases}</span>
        </div>
      </div>

      {/* Stream */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        <AnimatePresence initial={false}>
          {events.map(event => {
            const cfg = typeConfig[event.type];
            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: 20, height: 0 }}
                animate={{ opacity: 1, x: 0, height: 'auto' }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={`${cfg.bg} rounded-md px-3 py-2 text-xs`}
              >
                <div className="flex items-center justify-between">
                  <span className={cfg.color}>
                    {cfg.icon} {event.type.replace('-', ' ')}
                  </span>
                  <span className="text-muted-foreground font-mono-data text-[10px]">
                    {event.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                <div className="mt-1 text-muted-foreground truncate">
                  {event.category} → {event.channel}
                  {event.value && <span className="text-accent ml-1">₹{event.value.toLocaleString()}</span>}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </aside>
  );
}
