export default function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-lg border border-app-border bg-app-card p-4">
      <p className="text-xs uppercase tracking-wide text-app-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-app-text">{value}</p>
      {hint && <p className="mt-1 text-xs text-app-muted">{hint}</p>}
    </div>
  );
}
