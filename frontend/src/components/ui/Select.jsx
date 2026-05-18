export default function Select({ label, className = "", children, ...props }) {
  return (
    <label className="block space-y-2 text-sm">
      {label && <span className="text-app-muted">{label}</span>}
      <select
        className={`w-full rounded-md border border-app-border bg-app-bg px-3 py-2 text-app-text focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${className}`}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}
