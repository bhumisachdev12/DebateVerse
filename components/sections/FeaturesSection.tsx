import { Swords, Brain, Zap, BarChart3, Shield, Globe } from "lucide-react";
import { Card } from "@/components/ui/Card";

// ---------------------------------------------------------------------------
// FeaturesSection — communicates the product pillars.
// Kept intentionally simple: icon + title + copy. No interactivity needed.
// ---------------------------------------------------------------------------

const FEATURES = [
  {
    icon: Swords,
    title: "Adversarial Agents",
    description:
      "Two AI agents are seeded with opposing viewpoints and must construct the strongest possible case for their side.",
  },
  {
    icon: Brain,
    title: "AI Judging",
    description:
      "An independent judge agent evaluates logic, evidence, and rhetoric — scoring each round impartially.",
  },
  {
    icon: Zap,
    title: "Real-time Streaming",
    description:
      "Responses stream token-by-token so you watch the debate unfold live, just like a real debate room.",
  },
  {
    icon: BarChart3,
    title: "Round-by-Round Scoring",
    description:
      "Track momentum across rounds with live score bars. See which side gains ground as arguments develop.",
  },
  {
    icon: Shield,
    title: "Structured Format",
    description:
      "Debates follow a rigorous format: opening, rebuttals, and closing statements — no cheap shots allowed.",
  },
  {
    icon: Globe,
    title: "Any Topic",
    description:
      "From philosophy to tech policy to pop culture — if it can be debated, DebateVerse will debate it.",
  },
] as const;

export function FeaturesSection() {
  return (
    <section className="py-20 sm:py-28 border-t border-border" aria-labelledby="features-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2
            id="features-heading"
            className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight"
          >
            Built for the arena
          </h2>
          <p className="mt-3 text-foreground-secondary max-w-xl mx-auto">
            Every design decision serves one goal: the most compelling AI debate experience possible.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <Card key={title} className="group hover:border-accent/30 transition-colors duration-200">
              <Card.Body>
                <div className="h-9 w-9 rounded-lg bg-accent-muted border border-accent/20 flex items-center justify-center mb-4 group-hover:bg-accent/20 transition-colors">
                  <Icon className="h-[18px] w-[18px] text-accent" aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{title}</h3>
                <p className="text-sm text-foreground-secondary leading-relaxed">{description}</p>
              </Card.Body>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
