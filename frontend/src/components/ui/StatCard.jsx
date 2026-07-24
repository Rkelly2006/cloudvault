import { motion } from 'framer-motion';

// Soft tinted badge per accent — matches the file-type badges elsewhere.
const TONES = {
  brand: 'bg-brand-500/12 text-brand-600 dark:text-brand-400',
  pink: 'bg-pink-500/12 text-pink-600 dark:text-pink-400',
  emerald: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
  amber: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
};
const BARS = {
  brand: 'bg-brand-600',
  pink: 'bg-pink-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
};

export default function StatCard({ label, value, sub, icon: Icon, color = 'brand', progress = null }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="card p-5 hover:shadow-lift transition-shadow"
    >
      <div className="flex items-center justify-between">
        {Icon && (
          <span className={`w-11 h-11 rounded-full grid place-items-center ${TONES[color]}`}>
            <Icon className="w-5 h-5" />
          </span>
        )}
        {progress != null && (
          <span className="text-xs font-bold text-slate-400">{Math.round(progress)}%</span>
        )}
      </div>

      <div className="mt-4 text-sm text-slate-500">{label}</div>
      <div className="text-2xl font-bold mt-1 tracking-tight">{value}</div>
      {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}

      {progress != null && (
        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-night-800 overflow-hidden mt-3">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className={`h-full rounded-full ${BARS[color]}`}
          />
        </div>
      )}
    </motion.div>
  );
}
