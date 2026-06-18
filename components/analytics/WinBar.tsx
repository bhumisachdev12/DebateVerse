// ---------------------------------------------------------------------------
// WinBar — Pro vs Con win-rate split bar.
// Two coloured segments sized by percentage. Pure CSS, no charting library.
// ---------------------------------------------------------------------------

import { cn } from "@/lib/cn";

interface WinBarProps {
  proWins: number;
  conWins: number;
  proWinPct: number;
  conWinPct: number;
  className?: string;
}

export function WinBar({
  proWins,
  conWins,
  proWinPct,
  conWinPct,
  className,
}: WinBarProps) {
  const total = proWins + conWins;

  return (
    <div className={cn("rounded-2xl bg-background-elevated border border-border shadow-card p-5", className)}>
      <p className="text-xs text-muted uppercase tracking-widest font-medium mb-4">
        Win Distribution
      </p>

      {total === 0 ? (
        <div className="h-4 rounded-full bg-border" aria-label="No data yet" />
      ) : (
        <>
          {/* Split bar */}
          <div
            className="flex h-4 rounded-full overflow-hidden"
            role="img"
            aria-label={`Pro wins ${proWinPct}%, Con wins ${conWinPct}%`}
          >
            <div
              className="bg-debate-sideA transition-all duration-700"
              style={{ width: `${proWinPct}%` }}
            />
            <div
              className="bg-debate-sideB transition-all duration-700"
              style={{ width: `${conWinPct}%` }}
            />
          </div>

          {/* Legend */}
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-debate-sideA shrink-0" aria-hidden="true" />
              <span className="text-xs text-muted">
                🟢 Pro —{" "}
                <span className="font-semibold text-foreground">
                  {proWins} win{proWins !== 1 ? "s" : ""}
                </span>{" "}
                <span className="text-muted/70">({proWinPct}%)</span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted text-right">
                🔴 Con —{" "}
                <span className="font-semibold text-foreground">
                  {conWins} win{conWins !== 1 ? "s" : ""}
                </span>{" "}
                <span className="text-muted/70">({conWinPct}%)</span>
              </span>
              <span className="h-2.5 w-2.5 rounded-full bg-debate-sideB shrink-0" aria-hidden="true" />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
