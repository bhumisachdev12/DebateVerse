// ---------------------------------------------------------------------------
// ScoreBar — visual progress bar for a single judge score (1–10)
//
// Used by WinnerCard. Pure presentational component, no state.
// ---------------------------------------------------------------------------

import { cn } from "@/lib/cn";

interface ScoreBarProps {
  label: string;
  score: number; // 1–10
  colorClass: string; // Tailwind bg-* class for the filled bar
  className?: string;
}

export function ScoreBar({ label, score, colorClass, className }: ScoreBarProps) {
  const pct = Math.round((score / 10) * 100);

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted font-medium">{label}</span>
        <span className="text-xs font-semibold text-foreground tabular-nums">
          {score}
          <span className="text-muted font-normal">/10</span>
        </span>
      </div>

      {/* Track */}
      <div
        className="h-1.5 w-full rounded-full bg-border overflow-hidden"
        role="progressbar"
        aria-valuenow={score}
        aria-valuemin={1}
        aria-valuemax={10}
        aria-label={`${label}: ${score} out of 10`}
      >
        {/* Fill — width driven by inline style so Tailwind JIT doesn't need
            to generate every possible percentage class */}
        <div
          className={cn(
            "h-full rounded-full transition-all duration-700 ease-out",
            colorClass
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
