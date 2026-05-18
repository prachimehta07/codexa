export default function EmptyState({ title, description }) {
  return (
    <div className="rounded-lg border border-dashed border-app-border p-8 text-center">
      <p className="text-lg font-semibold text-app-text">{title}</p>
      {description && <p className="mt-2 text-sm text-app-muted">{description}</p>}
    </div>
  );
}
