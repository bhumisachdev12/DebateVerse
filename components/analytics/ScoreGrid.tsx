// ---------------------------------------------------------------------------
// ScoreGrid — 2×2 grid of the four average judge scores.
// Reuses ScoreBar from the existing design system.
// ---------------------------------------------------------------------------

import { ScoreBar } from "@/components/debate/ScoreBar";
import { cn } from "@/lib/cn";

interface ScoreGridProps {
  avgLogic: number;
  avgEvidence: number;
  avgPersuasiveness: number;
  avgConsistency: number;
  className?: string;
}

const SCORES = [
  { key: "avgLogic",          label: "Logic" },
  { key: "avgEvidence",       label: "Evidence" },
  { key: "avgPersuasiveness", label: "Persuasiveness" },
  { key: "avgConsistency",    label: "Consistency" },
] as const;

export function ScoreGrid({
  avgLogic,
  avgEvidence,
  avgPersuasiveness,
  avgConsistency,
  className,
}: ScoreGridProps) {
  const values: Record<typeof SCORES[number]["key"], number> = {
    avgLogic,
    avgEvidence,
    avgPersuasiveness,
    avgConsistency,
  };

  return (
    <div
      className={cn(
        "rounded-2xl bg-background-elevated border border-border shadow-card p-5",
        className
      )}
    >
      <p className="text-xs text-muted uppercase tracking-widest font-medium mb-5">
        Average Judge Scores
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
        {SCORES.map(({ key, label }) => (
          <div key={key}>
            <ScoreBar
              label={label}
              score={values[key]}
              colorClass="bg-debate-judge"
            />
            <p className="text-xs text-muted mt-1 text-right tabular-nums">
              avg {values[key].toFixed(1)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
