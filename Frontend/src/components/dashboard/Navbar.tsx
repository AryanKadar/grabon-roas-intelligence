import { motion } from 'framer-motion';

interface NavbarProps {
  onExport: () => void;
}

export function Navbar({ onExport }: NavbarProps) {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const fmt = (d: Date) => d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <nav className="h-16 border-b border-border bg-card/80 backdrop-blur-sm flex items-center px-6 gap-4 sticky top-0 z-50">
      {/* Logo */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
          <span className="text-primary font-bold text-sm">G</span>
        </div>
        <span className="font-bold text-foreground text-lg tracking-tight hidden sm:block">GrabOn</span>
      </div>

      {/* Title */}
      <div className="flex-1 text-center">
        <h1 className="text-sm sm:text-base font-semibold text-foreground">
          ROAS Intelligence — <span className="text-gradient-cyan">Rakuten Ready</span>
        </h1>
      </div>

      {/* Date range + Export */}
      <div className="flex items-center gap-4 shrink-0">
        <span className="text-xs font-mono-data text-muted-foreground hidden md:block">
          {fmt(weekAgo)} — {fmt(now)}
        </span>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onExport}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity glow-cyan"
        >
          Export as Static HTML Report
        </motion.button>
      </div>
    </nav>
  );
}
