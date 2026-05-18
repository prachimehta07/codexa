export default function Badge({ label, tone = "neutral" }) {
  const tones = {
    success: "bg-app-green/20 text-app-green border-app-green",
    danger: "bg-app-danger/20 text-app-danger border-app-danger",
    warn: "bg-app-warn/20 text-app-warn border-app-warn",
    neutral: "bg-app-card text-app-muted border-app-border"
  };

  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${tones[tone]}`}>
      {label}
    </span>
  );
}
