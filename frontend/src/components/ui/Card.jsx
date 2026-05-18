export default function Card({ className = "", children }) {
  return (
    <div className={`rounded-xl border border-app-border bg-app-card p-6 shadow-glow ${className}`}>
      {children}
    </div>
  );
}
