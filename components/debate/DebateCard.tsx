// ---------------------------------------------------------------------------
// DebateCard — single agent panel
//
// Handles all four status phases:
//   idle     → placeholder copy
//   thinking → animated skeleton
//   speaking → argument text fades in
//   done     → argument text, winner ring if applicable
// ---------------------------------------------------------------------------

import { cn } from "@/lib/cn";

// ─── Types ────────────────────────────────────────────────────────────────────

export type DebateCardVariant = "pro" | "con" | "judge";
export type DebateCardStatus = "idle" | "thinking" | "speaking" | "done";

export interface DebateCardProps {
  variant: DebateCardVariant;
  content?: string;
  status?: DebateCardStatus;
  /** Highlight this card as the debate winner */
  isWinner?: boolean;
  round?: number;
  className?: string;
}

// ─── Per-variant config ───────────────────────────────────────────────────────

const CONFIG = {
  pro: {
    emoji: "🟢",
    title: "Pro AI",
    subtitle: "Supporting the motion",
    idleText: "Waiting for debate to begin…",
    borderIdle: "border-border",
    borderActive: "border-debate-sideA/40",
    borderWinner: "border-debate-sideA/70",
    glow: "shadow-glow-sideA",
    glowWinner: "shadow-[0_0_40px_-4px_#3b82f699]",
    headerAccent: "text-debate-sideA",
    indicator: "bg-debate-sideA",
    badgeBg: "bg-debate-sideA/10 border-debate-sideA/20 text-debate-sideA",
    winnerBg: "bg-debate-sideA/5",
  },
  con: {
    emoji: "🔴",
    title: "Con AI",
    subtitle: "Opposing the motion",
    idleText: "Waiting for debate to begin…",
    borderIdle: "border-border",
    borderActive: "border-debate-sideB/40",
    borderWinner: "border-debate-sideB/70",
    glow: "shadow-glow-sideB",
    glowWinner: "shadow-[0_0_40px_-4px_#ef444499]",
    headerAccent: "text-debate-sideB",
    indicator: "bg-debate-sideB",
    badgeBg: "bg-debate-sideB/10 border-debate-sideB/20 text-debate-sideB",
    winnerBg: "bg-debate-sideB/5",
  },
  judge: {
    emoji: "⚖️",
    title: "Judge AI",
    subtitle: "Independent evaluator",
    idleText: "Awaiting both arguments…",
    borderIdle: "border-border",
    borderActive: "border-debate-judge/40",
    borderWinner: "border-debate-judge/70",
    glow: "shadow-[0_0_24px_-4px_#f59e0b66]",
    glowWinner: "shadow-[0_0_40px_-4px_#f59e0b99]",
    headerAccent: "text-debate-judge",
    indicator: "bg-debate-judge",
    badgeBg: "bg-debate-judge/10 border-debate-judge/20 text-debate-judge",
    winnerBg: "bg-debate-judge/5",
  },
} as const satisfies Record<DebateCardVariant, object>;

const STATUS_LABELS: Record<DebateCardStatus, string> = {
  idle: "Waiting",
  thinking: "Thinking…",
  speaking: "Speaking",
  done: "Done",
};

// ─── Component ───────────────────────────────────────────────────────────────

export function DebateCard({
  variant,
  content,
  status = "idle",
  isWinner = false,
  round,
  className,
}: DebateCardProps) {
  const cfg = CONFIG[variant];
  const isActive = status === "thinking" || status === "speaking";
  const isDone = status === "done";

  // Border priority: winner > active > idle
  const borderClass = isWinner
    ? cfg.borderWinner
    : isActive
    ? cfg.borderActive
    : cfg.borderIdle;

  const glowClass = isWinner ? cfg.glowWinner : isActive ? cfg.glow : "";

  return (
    <article
      aria-label={`${cfg.title} — ${cfg.subtitle}`}
      className={cn(
        "rounded-2xl bg-background-elevated border shadow-card",
        "flex flex-col transition-all duration-300",
        borderClass,
        glowClass,
        // Winner gets a subtle background tint
        isWinner && cfg.winnerBg,
        // Hover lift only when not a fixed winner card
        !isWinner && "hover:-translate-y-0.5",
        className
      )}
    >
      {/* ── Header ── */}
      <div className="px-5 pt-5 pb-4 border-b border-border/50">
        <div className="flex items-start justify-between gap-3">

          {/* Avatar + identity */}
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={cn(
                "h-10 w-10 rounded-xl flex items-center justify-center text-lg",
                "border bg-background shrink-0",
                isActive ? cfg.borderActive : "border-border/80"
              )}
              aria-hidden="true"
            >
              {cfg.emoji}
            </div>
            <div className="min-w-0">
              <h3 className={cn("font-semibold text-sm leading-tight", cfg.headerAccent)}>
                {cfg.title}
              </h3>
              <p className="text-xs text-muted mt-0.5 truncate">{cfg.subtitle}</p>
            </div>
          </div>

          {/* Right badges */}
          <div className="flex flex-col items-end gap-1.5 shrink-0">
            {/* Winner badge — shown when isWinner */}
            {isWinner && (
              <span
                className={cn(
                  "inline-flex items-center px-2 py-0.5 rounded-full",
                  "text-[10px] font-semibold border",
                  cfg.badgeBg
                )}
              >
                ✓ WINNER
              </span>
            )}
            {/* Status badge — shown when not winner or still active */}
            {(!isWinner || isActive) && (
              <StatusBadge status={status} cfg={cfg} />
            )}
            {round !== undefined && (
              <span className="text-[10px] text-muted tabular-nums">
                Round {round}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── Content body ── */}
      <div className="px-5 py-5 flex-1">
        {status === "thinking" ? (
          <ThinkingSkeleton />
        ) : isDone && content ? (
          /* Argument text — optimised for readability */
          <div
            className={cn(
              "animate-fade-in opacity-0",
              // prose-style spacing for long-form text
            )}
          >
            <p className="text-sm text-foreground-secondary leading-[1.75] tracking-[0.01em]">
              {content}
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted italic">
            {cfg.idleText}
          </p>
        )}
      </div>
    </article>
  );
}

// ─── StatusBadge ──────────────────────────────────────────────────────────────

interface StatusBadgeProps {
  status: DebateCardStatus;
  cfg: (typeof CONFIG)[DebateCardVariant];
}

function StatusBadge({ status, cfg }: StatusBadgeProps) {
  const isActive = status === "thinking" || status === "speaking";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full",
        "text-[10px] font-medium border transition-colors duration-300",
        isActive
          ? cfg.badgeBg
          : "bg-background text-muted border-border/50"
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full flex-shrink-0",
          isActive ? cfg.indicator : "bg-muted",
          isActive && "animate-pulse"
        )}
        aria-hidden="true"
      />
      {STATUS_LABELS[status]}
    </span>
  );
}

// ─── ThinkingSkeleton ─────────────────────────────────────────────────────────

function ThinkingSkeleton() {
  return (
    <div
      className="space-y-2.5 py-1"
      role="status"
      aria-label="Agent is thinking"
    >
      {[88, 72, 93, 60, 78].map((w, i) => (
        <div
          key={i}
          className="h-2 rounded-full bg-border animate-pulse"
          style={{ width: `${w}%`, animationDelay: `${i * 100}ms` }}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}
