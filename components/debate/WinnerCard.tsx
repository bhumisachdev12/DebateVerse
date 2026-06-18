// ---------------------------------------------------------------------------
// WinnerCard — premium verdict display shown after a debate completes.
//
// Receives the full JudgeResult and renders:
//   - Winner announcement with colour-coded identity
//   - Judge's reasoning sentence
//   - Visual score bars for Logic, Evidence, Persuasiveness
//
// Pure presentational component — no state, no side effects.
// ---------------------------------------------------------------------------

import { Trophy } from "lucide-react";
import { cn } from "@/lib/cn";
import { ScoreBar } from "./ScoreBar";
import type { JudgeResult } from "@/types/debate";

interface WinnerCardProps {
  result: JudgeResult;
  className?: string;
}

// Per-winner visual config — maps winner string to design tokens
const WINNER_CONFIG = {
  PRO: {
    label: "Pro AI Wins",
    description: "Supporting the motion",
    ringClass: "ring-debate-sideA/30",
    borderClass: "border-debate-sideA/40",
    glowClass: "shadow-glow-sideA",
    badgeBg: "bg-debate-sideA/10 border-debate-sideA/30 text-debate-sideA",
    scoreColor: "bg-debate-sideA",
    emoji: "🟢",
  },
  CON: {
    label: "Con AI Wins",
    description: "Opposing the motion",
    ringClass: "ring-debate-sideB/30",
    borderClass: "border-debate-sideB/40",
    glowClass: "shadow-glow-sideB",
    badgeBg: "bg-debate-sideB/10 border-debate-sideB/30 text-debate-sideB",
    scoreColor: "bg-debate-sideB",
    emoji: "🔴",
  },
} as const satisfies Record<"PRO" | "CON", object>;

export function WinnerCard({ result, className }: WinnerCardProps) {
  const cfg = WINNER_CONFIG[result.winner];

  return (
    <article
      aria-label={`Debate verdict: ${cfg.label}`}
      className={cn(
        // Base surface — elevated above regular cards
        "rounded-2xl bg-background-elevated",
        "border shadow-card",
        // Winner-coloured border + glow
        cfg.borderClass,
        cfg.glowClass,
        // Entry animation
        "animate-slide-up opacity-0",
        className
      )}
    >
      {/* ── Header ── */}
      <div
        className={cn(
          "px-6 pt-6 pb-5 border-b border-border/50",
          "flex items-start justify-between gap-4 flex-wrap"
        )}
      >
        <div className="flex items-center gap-4">
          {/* Trophy icon */}
          <div
            className="h-12 w-12 rounded-2xl bg-debate-judge/10 border border-debate-judge/30 flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <Trophy className="h-6 w-6 text-debate-judge" />
          </div>

          <div>
            <p className="text-xs text-muted uppercase tracking-widest font-medium mb-1">
              Judge&apos;s Verdict
            </p>
            <h3 className="text-xl font-bold text-foreground leading-tight">
              {cfg.emoji} {cfg.label}
            </h3>
            <p className="text-sm text-muted mt-0.5">{cfg.description}</p>
          </div>
        </div>

        {/* Winner badge */}
        <span
          className={cn(
            "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border",
            "shrink-0 self-start",
            cfg.badgeBg
          )}
        >
          WINNER
        </span>
      </div>

      {/* ── Body ── */}
      <div className="px-6 py-5 space-y-5">
        {/* Judge's reasoning */}
        <blockquote className="relative pl-4 border-l-2 border-debate-judge/50">
          <p className="text-sm text-foreground-secondary leading-relaxed italic">
            &ldquo;{result.reason}&rdquo;
          </p>
          <footer className="mt-1.5">
            <span className="text-xs text-muted">— Judge AI</span>
          </footer>
        </blockquote>

        {/* Score bars */}
        <div>
          <p className="text-xs text-muted uppercase tracking-widest font-medium mb-3">
            Winning Scores
          </p>
          <div className="space-y-3">
            <ScoreBar
              label="Logic"
              score={result.logic}
              colorClass={cfg.scoreColor}
            />
            <ScoreBar
              label="Evidence"
              score={result.evidence}
              colorClass={cfg.scoreColor}
            />
            <ScoreBar
              label="Persuasiveness"
              score={result.persuasiveness}
              colorClass={cfg.scoreColor}
            />
            <ScoreBar
              label="Consistency"
              score={result.consistency}
              colorClass={cfg.scoreColor}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
