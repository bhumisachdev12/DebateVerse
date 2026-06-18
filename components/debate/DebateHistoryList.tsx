"use client";

// ---------------------------------------------------------------------------
// DebateHistoryList — shows all saved debates with inline expand/collapse.
// Each card reveals topic, winner, scores, and timestamp. Clicking expands
// to show the full debate via DebateHistoryDetail.
// ---------------------------------------------------------------------------

import { useState } from "react";
import { ChevronDown, Trash2, Clock, Trophy, BookOpen } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { DebateHistoryDetail } from "./DebateHistoryDetail";
import { formatRelativeTime, truncate } from "@/lib/utils";
import type { DebateHistoryEntry } from "@/types/debate";

interface DebateHistoryListProps {
  debates: DebateHistoryEntry[];
  onDelete: (id: string) => void;
  onClear: () => void;
}

export function DebateHistoryList({
  debates,
  onDelete,
  onClear,
}: DebateHistoryListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  if (debates.length === 0) {
    return <EmptyState />;
  }

  function handleClear() {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    onClear();
    setConfirmClear(false);
  }

  return (
    <div>
      {/* List header */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <p className="text-sm text-muted">
          {debates.length} debate{debates.length !== 1 ? "s" : ""} saved
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleClear}
          className={cn(
            "gap-1.5 text-xs",
            confirmClear && "text-red-400 hover:text-red-300"
          )}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          {confirmClear ? "Confirm clear all?" : "Clear history"}
        </Button>
      </div>

      {/* Debate cards */}
      <div className="space-y-3">
        {debates.map((entry) => {
          const isOpen = expandedId === entry.id;
          return (
            <DebateHistoryCard
              key={entry.id}
              entry={entry}
              isOpen={isOpen}
              onToggle={() =>
                setExpandedId(isOpen ? null : entry.id)
              }
              onDelete={() => {
                if (isOpen) setExpandedId(null);
                onDelete(entry.id);
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

// ─── Individual card ──────────────────────────────────────────────────────────

interface DebateHistoryCardProps {
  entry: DebateHistoryEntry;
  isOpen: boolean;
  onToggle: () => void;
  onDelete: () => void;
}

function DebateHistoryCard({
  entry,
  isOpen,
  onToggle,
  onDelete,
}: DebateHistoryCardProps) {
  const winnerVariant = entry.judge.winner === "PRO" ? "sideA" : "sideB";
  const winnerLabel =
    entry.judge.winner === "PRO" ? "🟢 Pro wins" : "🔴 Con wins";
  const avgScore = Math.round(
    (entry.judge.logic +
      entry.judge.evidence +
      entry.judge.persuasiveness +
      entry.judge.consistency) /
      4
  );

  return (
    <article
      className={cn(
        "rounded-xl bg-background-elevated border transition-colors duration-150",
        isOpen ? "border-accent/40" : "border-border hover:border-border/80"
      )}
    >
      {/* Card header — always visible, click to toggle */}
      <button
        onClick={onToggle}
        className="w-full text-left px-5 py-4 flex items-start gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 rounded-xl"
        aria-expanded={isOpen}
      >
        {/* Icon */}
        <div className="h-8 w-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0 mt-0.5">
          <BookOpen className="h-4 w-4 text-accent" aria-hidden="true" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground leading-snug">
            {truncate(entry.topic, 100)}
          </p>
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            <Badge variant={winnerVariant} className="text-xs">
              <Trophy className="h-2.5 w-2.5" aria-hidden="true" />
              {winnerLabel}
            </Badge>
            <span className="text-xs text-muted">Avg score: {avgScore}/10</span>
            <span className="flex items-center gap-1 text-xs text-muted">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {formatRelativeTime(new Date(entry.createdAt))}
            </span>
          </div>
        </div>

        {/* Chevron */}
        <ChevronDown
          className={cn(
            "h-4 w-4 text-muted shrink-0 mt-1 transition-transform duration-200",
            isOpen && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>

      {/* Expanded detail */}
      {isOpen && (
        <div className="px-5 pb-5 border-t border-border/50 mt-0 pt-5">
          {/* Score pills */}
          <div className="flex flex-wrap gap-2 mb-6">
            {(
              [
                ["Logic", entry.judge.logic],
                ["Evidence", entry.judge.evidence],
                ["Persuasiveness", entry.judge.persuasiveness],
                ["Consistency", entry.judge.consistency],
              ] as [string, number][]
            ).map(([label, score]) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-background border border-border text-xs text-muted"
              >
                <span className="font-semibold text-foreground">{score}</span>
                <span>/10</span>
                <span className="text-muted/70">·</span>
                <span>{label}</span>
              </span>
            ))}

            {/* Delete button lives here so it doesn't clutter the header */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="ml-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs text-muted hover:text-red-400 hover:bg-red-400/8 border border-transparent hover:border-red-400/20 transition-colors duration-150"
              aria-label="Delete this debate"
            >
              <Trash2 className="h-3 w-3" aria-hidden="true" />
              Delete
            </button>
          </div>

          <DebateHistoryDetail entry={entry} />
        </div>
      )}
    </article>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="text-center py-20">
      <div className="h-14 w-14 rounded-2xl bg-background-elevated border border-border flex items-center justify-center mx-auto mb-4">
        <BookOpen className="h-6 w-6 text-muted" aria-hidden="true" />
      </div>
      <h2 className="text-lg font-semibold text-foreground mb-2">
        No debates yet
      </h2>
      <p className="text-sm text-muted max-w-xs mx-auto">
        Start a debate on the home page and your completed debates will appear
        here.
      </p>
    </div>
  );
}
