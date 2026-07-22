import { motion } from 'framer-motion';

export default function StatCard({ label, value, sub, icon: Icon, color = 'brand' }) {
  const colors = {
    brand: 'from-brand-500 to-indigo-500 shadow-brand-500/20',
    pink: 'from-pink-500 to-rose-500 shadow-pink-500/20',
    emerald: 'from-emerald-500 to-teal-500 shadow-emerald-500/20',
    amber: 'from-amber-500 to-orange-500 shadow-amber-500/20',
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="card p-5 relative overflow-hidden"
    >
      <div
        className={`absolute -top-6 -right-6 w-24 h-24 rounded-full opacity-20 blur-2xl bg-gradient-to-br ${colors[color]}`}
      />
      {Icon && (
        <div
          className={`inline-flex w-10 h-10 rounded-xl items-center justify-center bg-gradient-to-br ${colors[color]} text-white shadow-md`}
        >
          <Icon className="w-5 h-5" />
        </div>
      )}
      <div className="mt-3 text-sm text-slate-500">{label}</div>
      <div className="text-2xl font-bold mt-1">{value}</div>
      {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
    </motion.div>
  );
}
