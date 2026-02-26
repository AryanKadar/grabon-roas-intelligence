import { motion } from 'framer-motion';
import type { AttributionModel } from '@/lib/attribution';
import { ATTRIBUTION_MODELS } from '@/lib/attribution';

interface AttributionToggleProps {
  value: AttributionModel;
  onChange: (model: AttributionModel) => void;
}

export function AttributionToggle({ value, onChange }: AttributionToggleProps) {
  return (
    <div className="inline-flex rounded-xl bg-secondary p-1 gap-1">
      {ATTRIBUTION_MODELS.map(model => (
        <button
          key={model.value}
          onClick={() => onChange(model.value)}
          className="relative px-4 py-2 rounded-lg text-xs font-medium transition-colors"
        >
          {value === model.value && (
            <motion.div
              layoutId="attribution-pill"
              className="absolute inset-0 bg-primary rounded-lg glow-cyan"
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            />
          )}
          <span className={`relative z-10 ${value === model.value ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
            {model.label}
          </span>
        </button>
      ))}
    </div>
  );
}
