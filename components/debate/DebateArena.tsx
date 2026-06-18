"use client";

// ---------------------------------------------------------------------------
// DebateArena — 3-round debate orchestrator
//
// State machine:
//   idle → loading → round1 → round2 → round3 → judging → complete
//                                                        ↘ error
//
// The API returns all rounds at once. The UI reveals them sequentially
// with brief delays so users can read each round before the next appears.
// This gives the experience of watching a live debate unfold.
// ---------------------------------------------------------------------------

import { useState, useRef } from "react";
import { Swords, RotateCcw } from "lucide-react";
import { DebateInput } from "./DebateInput";
import { RoundSection } from "./RoundSection";
import { WinnerCard } from "./WinnerCard";
import { ArenaStatus } from "./ArenaStatus";
import { Button } from "@/components/ui/Button";
import { useDebateHistory } from "@/hooks/useDebateHistory";
import type { ArenaState } from "./ArenaStatus";
import type { DebateResult } from "@/types/debate";

// ─── Loading messages rotated during each phase ───────────────────────────────

const LOADING_MESSAGES: Record<string, readonly string[]> = {
  round1: [
    "Pro AI constructing opening argument…",
    "Con AI constructing opening argument…",
    "Establishing opening positions…",
  ],
  round2: [
    "Pro AI analysing opponent's opening…",
    "Con AI preparing rebuttal…",
    "Agents are challenging each other's claims…",
  ],
  round3: [
    "Pro AI crafting closing statement…",
    "Con AI crafting closing statement…",
    "Agents are summarising their strongest arguments…",
  ],
  judging: [
    "Judge AI reviewing all three rounds…",
    "Weighing logic, evidence, and consistency…",
    "Deliberating on the final verdict…",
  ],
};

const MESSAGE_INTERVAL = 2800;

// How long each round is shown before the next appears (ms)
const ROUND_REVEAL_DELAY = 800;

// ─── Revealed-rounds state ────────────────────────────────────────────────────

interface RevealedRounds {
  round1: boolean;
  round2: boolean;
  round3: boolean;
}

// ─── Component ───────────────────────────────────────────────────────────────

export function DebateArena() {
  const [topic, setTopic]               = useState("");
  const [arenaState, setArenaState]     = useState<ArenaState>("idle");
  const [result, setResult]             = useState<DebateResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [subMessage, setSubMessage]     = useState("");
  const [revealed, setRevealed]         = useState<RevealedRounds>({
    round1: false, round2: false, round3: false,
  });

  const messageTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { saveDebate } = useDebateHistory();

  // ── Message rotation ───────────────────────────────────────────────────────

  function startMessages(phase: string) {
    const msgs = LOADING_MESSAGES[phase] ?? [];
    let idx = 0;
    setSubMessage(msgs[0] ?? "");
    messageTimerRef.current = setInterval(() => {
      idx = (idx + 1) % msgs.length;
      setSubMessage(msgs[idx] ?? "");
    }, MESSAGE_INTERVAL);
  }

  function stopMessages() {
    if (messageTimerRef.current) {
      clearInterval(messageTimerRef.current);
      messageTimerRef.current = null;
    }
    setSubMessage("");
  }

  // ── Sequential round reveal ────────────────────────────────────────────────

  async function revealRoundsSequentially() {
    // Show each round with a brief pause between — feels like live debate
    setRevealed({ round1: true, round2: false, round3: false });
    await delay(ROUND_REVEAL_DELAY);
    setRevealed({ round1: true, round2: true, round3: false });
    await delay(ROUND_REVEAL_DELAY);
    setRevealed({ round1: true, round2: true, round3: true });
  }

  // ── Debate submission ──────────────────────────────────────────────────────

  async function handleStart(submittedTopic: string) {
    setResult(null);
    setErrorMessage(null);
    setTopic(submittedTopic);
    setRevealed({ round1: false, round2: false, round3: false });
    setArenaState("loading");

    await delay(350);

    // Show round-1 loading state while API runs
    setArenaState("debating");
    startMessages("round1");

    let data: DebateResult;

    try {
      const response = await fetch("/api/debate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: submittedTopic }),
        // Local models can be slow — allow up to 15 min for 7 calls
        signal: AbortSignal.timeout(900_000),
      });

      // Rotate through round 2 and 3 messages while waiting
      // (The actual parallel execution happens server-side; we simulate phases)
      await delay(5000);
      stopMessages();
      startMessages("round2");
      await delay(5000);
      stopMessages();
      startMessages("round3");

      if (!response.ok) {
        const errBody = await response.json().catch(() => null);
        throw new Error(
          errBody?.error?.message ?? `Request failed (${response.status})`
        );
      }

      const json = await response.json();
      if (!json.success) throw new Error(json.error?.message ?? "Unknown API error.");

      data = json.data as DebateResult;

      // Transition to judging phase
      stopMessages();
      setArenaState("judging");
      startMessages("judging");
      await delay(1200);
      stopMessages();

    } catch (err) {
      stopMessages();
      let msg = "Something went wrong. Please try again.";
      if (err instanceof Error) {
        if (err.name === "TimeoutError" || err.message.includes("timeout")) {
          msg = "The debate timed out (3 rounds can take up to 90 seconds). Please try again.";
        } else if (err.message.includes("Failed to fetch") || err.message.includes("NetworkError")) {
          msg = "Network error. Check your connection and try again.";
        } else if (err.message.length < 220) {
          msg = err.message;
        }
      }
      setErrorMessage(msg);
      setArenaState("error");
      return;
    }

    // Persist before revealing so history is available immediately
    saveDebate(data);

    // Reveal rounds one-by-one then mark complete
    setResult(data);
    await revealRoundsSequentially();
    setArenaState("complete");
  }

  // ── Reset ──────────────────────────────────────────────────────────────────

  function handleReset() {
    stopMessages();
    setTopic("");
    setResult(null);
    setErrorMessage(null);
    setArenaState("idle");
    setSubMessage("");
    setRevealed({ round1: false, round2: false, round3: false });

    setTimeout(() => {
      document.getElementById("debate-topic-input")?.focus();
      document.getElementById("start-debate")?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  }

  // ── Derived state ──────────────────────────────────────────────────────────

  const isLoading = ["loading", "debating", "judging"].includes(arenaState);
  const hasResult = arenaState === "complete" && result !== null;

  return (
    <>
      {/* ── Section 1: Topic Input ── */}
      <DebateInput
        onStart={handleStart}
        isLoading={isLoading}
        currentTopic={topic}
      />

      {/* ── Section 2: Debate Arena ── */}
      <section
        id="arena"
        aria-labelledby="arena-heading"
        className="py-16 sm:py-20 border-t border-border"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section header */}
          <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-accent-muted border border-accent/20 flex items-center justify-center shrink-0">
                <Swords className="h-4 w-4 text-accent" aria-hidden="true" />
              </div>
              <div>
                <h2 id="arena-heading" className="text-lg font-semibold text-foreground">
                  Debate Arena
                  {hasResult && (
                    <span className="ml-2 text-xs font-normal text-muted">3 rounds</span>
                  )}
                </h2>
                <p className="text-xs text-muted mt-0.5 line-clamp-1">
                  {topic || "Enter a topic above to begin"}
                </p>
              </div>
            </div>

            {(hasResult || arenaState === "error") && (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleReset}
                className="gap-1.5 shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                New Debate
              </Button>
            )}
          </div>

          {/* ── Arena Status ── */}
          <ArenaStatus
            state={arenaState}
            topic={topic}
            subMessage={subMessage || undefined}
            errorMessage={errorMessage ?? undefined}
            onRetry={arenaState === "error" ? () => topic && handleStart(topic) : undefined}
          />

          {/* ── Round sections — revealed sequentially ── */}
          {result && (
            <div className="mt-8 space-y-8">

              {revealed.round1 && (
                <RoundSection
                  roundNumber={1}
                  type="opening"
                  proContent={result.rounds.round1.pro}
                  conContent={result.rounds.round1.con}
                />
              )}

              {revealed.round2 && (
                <RoundSection
                  roundNumber={2}
                  type="rebuttal"
                  proContent={result.rounds.round2.pro}
                  conContent={result.rounds.round2.con}
                />
              )}

              {revealed.round3 && (
                <RoundSection
                  roundNumber={3}
                  type="closing"
                  proContent={result.rounds.round3.pro}
                  conContent={result.rounds.round3.con}
                />
              )}

              {/* ── Winner card ── */}
              {hasResult && (
                <WinnerCard result={result.judge} className="mt-2" />
              )}
            </div>
          )}

          {/* Idle/loading placeholder cards */}
          {!result && !isLoading && arenaState === "idle" && (
            <IdlePlaceholder />
          )}

          {isLoading && (
            <LoadingPlaceholder phase={arenaState} />
          )}

        </div>
      </section>
    </>
  );
}

// ─── Idle placeholder ─────────────────────────────────────────────────────────

function IdlePlaceholder() {
  return (
    <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
      {(["🟢 Pro AI", "🔴 Con AI"] as const).map((label) => (
        <div
          key={label}
          className="rounded-xl bg-background-elevated border border-border p-5"
        >
          <p className="text-sm font-medium text-muted">{label}</p>
          <p className="text-xs text-muted italic mt-2">Waiting for debate to begin…</p>
        </div>
      ))}
    </div>
  );
}

// ─── Loading placeholder ──────────────────────────────────────────────────────

function LoadingPlaceholder({ phase }: { phase: ArenaState }) {
  const roundLabel =
    phase === "debating" ? "Round 1 — Opening Arguments" :
    phase === "judging"  ? "Judge deliberating…" :
                           "Preparing…";

  return (
    <div className="mt-8 space-y-4">
      <div className="flex items-center gap-3 mb-4">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/20 border border-accent/30 text-xs font-bold text-accent shrink-0">
          ···
        </span>
        <p className="text-sm font-medium text-foreground">{roundLabel}</p>
        <div className="flex-1 h-px bg-border/60" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {(["pro", "con"] as const).map((side) => (
          <div
            key={side}
            className={`rounded-xl bg-background-elevated border p-5 ${
              side === "pro" ? "border-debate-sideA/25" : "border-debate-sideB/25"
            }`}
          >
            <div className="flex items-center gap-2 mb-3 pb-3 border-b border-border/40">
              <span className="text-base">{side === "pro" ? "🟢" : "🔴"}</span>
              <span className={`text-xs font-semibold ${
                side === "pro" ? "text-debate-sideA" : "text-debate-sideB"
              }`}>
                {side === "pro" ? "Pro AI" : "Con AI"}
              </span>
            </div>
            <div className="space-y-2">
              {[88, 72, 85, 60].map((w, i) => (
                <div
                  key={i}
                  className="h-2 rounded-full bg-border animate-pulse"
                  style={{ width: `${w}%`, animationDelay: `${i * 100}ms` }}
                  aria-hidden="true"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Utility ──────────────────────────────────────────────────────────────────

function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
