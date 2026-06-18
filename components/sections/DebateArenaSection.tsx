import { Swords, Crown, Cpu } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

// ---------------------------------------------------------------------------
// DebateArenaSection — placeholder for the live debate arena.
//
// This section shows the core product concept with placeholder agents
// so the page communicates the full value prop even before debate logic
// is built. Replace the static content with live data in Phase 2.
// ---------------------------------------------------------------------------

export function DebateArenaSection() {
  return (
    <section className="py-20 sm:py-28" aria-labelledby="arena-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-14">
          <Badge variant="muted" className="mb-4">
            <Swords className="h-3 w-3" aria-hidden="true" />
            Debate Arena
          </Badge>
          <h2
            id="arena-heading"
            className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight"
          >
            The Arena
          </h2>
          <p className="mt-3 text-foreground-secondary max-w-xl mx-auto">
            Two AI agents argue opposing sides. A third acts as an impartial judge.
            Real-time, structured, and ruthlessly logical.
          </p>
        </div>

        {/* Arena layout — Side A | Judge | Side B */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
          {/* Side A agent */}
          <AgentCard
            name="Agent Alpha"
            stance="FOR"
            bio="Argues in favour of the proposition with evidence-based reasoning."
            side="A"
          />

          {/* Judge — centre column */}
          <JudgeCard />

          {/* Side B agent */}
          <AgentCard
            name="Agent Beta"
            stance="AGAINST"
            bio="Challenges the proposition with counter-arguments and refutations."
            side="B"
          />
        </div>

        {/* Topic input placeholder */}
        <TopicInputPlaceholder />
      </div>
    </section>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

interface AgentCardProps {
  name: string;
  stance: string;
  bio: string;
  side: "A" | "B";
}

function AgentCard({ name, stance, bio, side }: AgentCardProps) {
  const isSideA = side === "A";

  return (
    <Card
      glow={isSideA ? "sideA" : "sideB"}
      className="flex flex-col gap-4"
    >
      <Card.Header>
        <div className="flex items-start justify-between gap-2">
          {/* Avatar placeholder */}
          <div
            className={`h-10 w-10 rounded-xl flex items-center justify-center text-sm font-bold ${
              isSideA
                ? "bg-debate-sideA/20 text-debate-sideA border border-debate-sideA/30"
                : "bg-debate-sideB/20 text-debate-sideB border border-debate-sideB/30"
            }`}
            aria-hidden="true"
          >
            <Cpu className="h-5 w-5" />
          </div>
          <Badge variant={isSideA ? "sideA" : "sideB"}>{stance}</Badge>
        </div>
        <h3 className="mt-3 font-semibold text-foreground">{name}</h3>
        <p className="text-xs text-muted mt-1">{bio}</p>
      </Card.Header>

      <Card.Body>
        {/* Message stream placeholder */}
        <div className="space-y-2">
          {[70, 55, 80].map((w, i) => (
            <div key={i} className="flex gap-2">
              <div className="h-3 rounded-full bg-border/80 flex-shrink-0" style={{ width: 8 }} />
              <div className="h-3 rounded-full bg-border/60" style={{ width: `${w}%` }} />
            </div>
          ))}
          <p className="text-xs text-muted-foreground italic mt-3">
            Waiting for debate to start…
          </p>
        </div>
      </Card.Body>
    </Card>
  );
}

function JudgeCard() {
  return (
    <Card className="flex flex-col gap-4 border-debate-judge/30 md:scale-105 md:z-10">
      <Card.Header className="border-b border-debate-judge/20">
        <div className="flex items-start justify-between gap-2">
          <div
            className="h-10 w-10 rounded-xl flex items-center justify-center bg-debate-judge/20 text-debate-judge border border-debate-judge/30"
            aria-hidden="true"
          >
            <Crown className="h-5 w-5" />
          </div>
          <Badge variant="judge">JUDGE</Badge>
        </div>
        <h3 className="mt-3 font-semibold text-foreground">Judge Arbiter</h3>
        <p className="text-xs text-muted mt-1">
          Evaluates arguments on logic, evidence, and rhetorical strength.
        </p>
      </Card.Header>

      <Card.Body>
        {/* Verdict placeholder */}
        <div className="rounded-xl border border-border/50 bg-background p-4 text-center">
          <p className="text-xs text-muted mb-1">Verdict</p>
          <p className="text-2xl font-bold text-foreground-tertiary">—</p>
          <p className="text-xs text-muted mt-1">Awaiting debate completion</p>
        </div>

        {/* Score bars */}
        <div className="mt-4 space-y-2">
          <ScoreBar label="Side A" value={0} color="bg-debate-sideA" />
          <ScoreBar label="Side B" value={0} color="bg-debate-sideB" />
        </div>
      </Card.Body>
    </Card>
  );
}

function ScoreBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between text-xs text-muted mb-1">
        <span>{label}</span>
        <span>{value}/10</span>
      </div>
      <div className="h-1.5 rounded-full bg-border overflow-hidden">
        <div
          className={`h-full rounded-full ${color} transition-all duration-700`}
          style={{ width: `${value * 10}%` }}
          role="progressbar"
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={10}
        />
      </div>
    </div>
  );
}

function TopicInputPlaceholder() {
  return (
    <div className="mt-10 max-w-2xl mx-auto">
      <div className="rounded-2xl border border-border bg-background-elevated p-6 text-center">
        <p className="text-sm text-muted mb-4">
          Enter a topic to start a new debate
        </p>
        <div className="flex gap-3">
          <input
            type="text"
            disabled
            placeholder="e.g. AI will surpass human intelligence by 2030"
            className="flex-1 px-4 py-2.5 rounded-xl bg-background border border-border text-sm text-foreground-secondary placeholder:text-muted outline-none cursor-not-allowed"
            aria-label="Debate topic input (coming soon)"
          />
          <Button disabled>
            Debate
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          Debate logic coming soon — building the foundation first.
        </p>
      </div>
    </div>
  );
}
