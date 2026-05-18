export default function Loading({ label = "Loading..." }) {
  return (
    <div className="flex items-center gap-3 text-app-muted">
      <span className="h-2 w-2 animate-ping rounded-full bg-app-accent" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
