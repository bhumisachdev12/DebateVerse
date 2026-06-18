// ---------------------------------------------------------------------------
// RoundSection — displays one round of the debate (Pro + Con side by side)
//
// Used by DebateArena to render each of the 3 rounds.
// Pure presentational component — all data comes from props.
// ---------------------------------------------------------------------------

import { cn } from "@/lib/cn";

export type RoundType = "opening" | "rebuttal" | "closing";

interface RoundSectionProps {
  roundNumber: 1 | 2 | 3;
  type: RoundType;
  proContent: string;
  conContent: string;
  /** When true, shows animated thinking skeletons instead of content */
  isLoading?: boolean;
  className?: string;
}

const ROUND_META: Record<RoundType, { label: string; proLabel: string; conLabel: string }> = {
  opening:  { label: "Opening Arguments", proLabel: "Pro Opening",  conLabel: "Con Opening"  },
  rebuttal: { label: "Rebuttals",          proLabel: "Pro Rebuttal", conLabel: "Con Rebuttal" },
  closing:  { label: "Closing Statements", proLabel: "Pro Closing",  conLabel: "Con Closing"  },
};

export function RoundSection({
  roundNumber,
  type,
  proContent,
  conContent,
  isLoading = false,
  className,
}: RoundSectionProps) {
  const meta = ROUND_META[type];

  return (
    <div className={cn("animate-fade-in opacity-0", className)}>
      {/* Round header */}
      <div className="flex items-center gap-3 mb-4">
        <span
          className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/20 border border-accent/30 text-xs font-bold text-accent shrink-0"
          aria-hidden="true"
        >
          {roundNumber}
        </span>
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Round {roundNumber}
          </h3>
          <p className="text-xs text-muted">{meta.label}</p>
        </div>
        {/* Divider line */}
        <div className="flex-1 h-px bg-border/60" aria-hidden="true" />
      </div>

      {/* Two-column card grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-4">
        <ArgumentCard
          side="pro"
          label={meta.proLabel}
          content={proContent}
          isLoading={isLoading}
        />
        <ArgumentCard
          side="con"
          label={meta.conLabel}
          content={conContent}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}

// ─── ArgumentCard ─────────────────────────────────────────────────────────────

interface ArgumentCardProps {
  side: "pro" | "con";
  label: string;
  content: string;
  isLoading: boolean;
}

const SIDE_CONFIG = {
  pro: {
    emoji: "🟢",
    headerColor: "text-debate-sideA",
    borderColor: "border-debate-sideA/25",
    dotColor: "bg-debate-sideA",
    labelBg: "bg-debate-sideA/8 border-debate-sideA/20",
  },
  con: {
    emoji: "🔴",
    headerColor: "text-debate-sideB",
    borderColor: "border-debate-sideB/25",
    dotColor: "bg-debate-sideB",
    labelBg: "bg-debate-sideB/8 border-debate-sideB/20",
  },
} as const;

function ArgumentCard({ side, label, content, isLoading }: ArgumentCardProps) {
  const cfg = SIDE_CONFIG[side];

  return (
    <div
      className={cn(
        "rounded-xl bg-background-elevated border shadow-card",
        "flex flex-col",
        cfg.borderColor
      )}
    >
      {/* Card header */}
      <div className="px-4 pt-4 pb-3 border-b border-border/40 flex items-center gap-2">
        <span className="text-base leading-none" aria-hidden="true">{cfg.emoji}</span>
        <span className={cn("text-xs font-semibold", cfg.headerColor)}>{label}</span>
      </div>

      {/* Card body */}
      <div className="px-4 py-4 flex-1">
        {isLoading ? (
          <LoadingSkeleton dotColor={cfg.dotColor} />
        ) : (
          <p className="text-sm text-foreground-secondary leading-[1.75] tracking-[0.01em]">
            {content}
          </p>
        )}
      </div>
    </div>
  );
}

// ─── LoadingSkeleton ──────────────────────────────────────────────────────────

function LoadingSkeleton({ dotColor }: { dotColor: string }) {
  return (
    <div role="status" aria-label="Loading argument">
      <div className="flex items-center gap-2 mb-3">
        <span className={cn("h-1.5 w-1.5 rounded-full animate-pulse", dotColor)} aria-hidden="true" />
        <span className="text-xs text-muted italic">Generating…</span>
      </div>
      <div className="space-y-2">
        {[90, 75, 85, 60, 80].map((w, i) => (
          <div
            key={i}
            className="h-2 rounded-full bg-border animate-pulse"
            style={{ width: `${w}%`, animationDelay: `${i * 90}ms` }}
            aria-hidden="true"
          />
        ))}
      </div>
    </div>
  );
}
