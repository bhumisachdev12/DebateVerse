// ---------------------------------------------------------------------------
// ArenaStatus — contextual status panel below the debate cards.
//
// Shows a different message for every phase of the debate lifecycle.
// Uses aria-live so screen readers announce state changes automatically.
// ---------------------------------------------------------------------------

import { cn } from "@/lib/cn";
import { CheckCircle2, Clock3, Loader2, AlertCircle, RefreshCw } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ArenaState =
  | "idle"
  | "loading"
  | "debating"
  | "judging"
  | "complete"
  | "error";

export interface ArenaStatusProps {
  state?: ArenaState;
  topic?: string;
  /** Contextual sub-message, e.g. "Pro AI thinking…" */
  subMessage?: string;
  errorMessage?: string;
  /** Allow parent to offer a retry action */
  onRetry?: () => void;
}

// ─── State config ─────────────────────────────────────────────────────────────

const STATE_CONFIG: Record<
  ArenaState,
  { Icon: React.ElementType; iconClass: string; label: string; dotClass: string }
> = {
  idle: {
    Icon: Clock3,
    iconClass: "text-muted",
    label: "Ready to begin a debate.",
    dotClass: "bg-muted",
  },
  loading: {
    Icon: Loader2,
    iconClass: "text-accent animate-spin",
    label: "Preparing the arena…",
    dotClass: "bg-accent animate-pulse",
  },
  debating: {
    Icon: Loader2,
    iconClass: "text-debate-sideA animate-spin",
    label: "Agents are debating…",
    dotClass: "bg-debate-sideA animate-pulse",
  },
  judging: {
    Icon: Loader2,
    iconClass: "text-debate-judge animate-spin",
    label: "Judge is deliberating…",
    dotClass: "bg-debate-judge animate-pulse",
  },
  complete: {
    Icon: CheckCircle2,
    iconClass: "text-debate-sideA",
    label: "Debate complete.",
    dotClass: "bg-debate-sideA",
  },
  error: {
    Icon: AlertCircle,
    iconClass: "text-debate-sideB",
    label: "Something went wrong.",
    dotClass: "bg-debate-sideB",
  },
};

// ─── Component ───────────────────────────────────────────────────────────────

export function ArenaStatus({
  state = "idle",
  topic,
  subMessage,
  errorMessage,
  onRetry,
}: ArenaStatusProps) {
  const { Icon, iconClass, label, dotClass } = STATE_CONFIG[state];
  const isActive = state === "loading" || state === "debating" || state === "judging";
  const primaryLabel = state === "error" && errorMessage ? errorMessage : label;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      aria-label="Arena status"
      className={cn(
        "rounded-2xl bg-background-elevated border border-border shadow-card",
        "px-5 py-4 transition-all duration-300"
      )}
    >
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {/* Left — indicator + icon + message */}
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={cn("h-2 w-2 rounded-full flex-shrink-0", dotClass)}
            aria-hidden="true"
          />
          <Icon
            className={cn("h-4 w-4 flex-shrink-0", iconClass)}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground">{primaryLabel}</p>
            {/* Sub-message: contextual per-agent progress text */}
            {subMessage && (
              <p className="text-xs text-muted mt-0.5">{subMessage}</p>
            )}
            {/* Topic line during active states */}
            {topic && isActive && !subMessage && (
              <p className="text-xs text-muted mt-0.5 truncate">
                Topic: <span className="text-foreground-secondary">{topic}</span>
              </p>
            )}
          </div>
        </div>

        {/* Right — complete badge or retry button */}
        {state === "complete" && (
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-debate-sideA/10 text-debate-sideA border border-debate-sideA/20 shrink-0">
            Verdict delivered
          </span>
        )}
        {state === "error" && onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className={cn(
              "inline-flex items-center gap-1.5 text-xs font-medium shrink-0",
              "px-3 py-1.5 rounded-lg border border-border",
              "text-foreground-secondary hover:text-foreground hover:border-accent/40",
              "transition-colors duration-150",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
            )}
          >
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            Try again
          </button>
        )}
      </div>

      {/* Indeterminate progress bar — active states only */}
      {isActive && (
        <div className="mt-3 h-px w-full bg-border overflow-hidden rounded-full">
          <div
            className={cn(
              "h-full rounded-full",
              state === "loading"  && "bg-accent",
              state === "debating" && "bg-debate-sideA",
              state === "judging"  && "bg-debate-judge",
              "animate-[indeterminate_1.8s_ease-in-out_infinite]"
            )}
            style={{ width: "40%" }}
            aria-hidden="true"
          />
        </div>
      )}
    </div>
  );
}
