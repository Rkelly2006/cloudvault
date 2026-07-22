export default function EmptyState({ icon: Icon, title, hint, action }) {
  return (
    <div className="card p-12 grid place-items-center text-center">
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-brand-500/10 grid place-items-center text-brand-600 mb-4">
          <Icon className="w-7 h-7" />
        </div>
      )}
      <h3 className="font-semibold text-lg">{title}</h3>
      {hint && <p className="text-sm text-slate-500 mt-1 max-w-md">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
