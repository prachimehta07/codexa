import { Link } from "react-router-dom";
import Card from "../components/ui/Card.jsx";

const features = [
  {
    title: "Daily AI problems",
    description: "A new coding prompt every day with instant evaluation."
  },
  {
    title: "Performance insights",
    description: "Get runtime, memory, and score breakdowns per submission."
  },
  {
    title: "AI explanations",
    description: "Understand why a solution passes or fails in seconds."
  },
  {
    title: "Leaderboard battles",
    description: "Compete with the fastest solutions and climb the ranks."
  }
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-app-bg px-6 py-16">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div className="space-y-6">
            <p className="text-sm uppercase tracking-[0.3em] text-app-muted">
              Codexa
            </p>
            <h1 className="text-4xl font-semibold leading-tight text-app-text sm:text-5xl">
              Build daily coding momentum with AI-powered feedback.
            </h1>
            <p className="text-lg text-app-muted">
              Codexa delivers a curated problem, live evaluation, and ranking insights
              so you can level up faster than traditional platforms.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/auth/signup"
                className="rounded-md bg-app-accent px-5 py-3 text-sm font-semibold text-black"
              >
                Create account
              </Link>
              <Link
                to="/auth/login"
                className="rounded-md border border-app-border px-5 py-3 text-sm font-semibold text-app-text"
              >
                Log in
              </Link>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {features.map((feature) => (
              <Card key={feature.title}>
                <h3 className="text-lg font-semibold text-app-text">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm text-app-muted">
                  {feature.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
