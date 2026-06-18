"use client";

// ---------------------------------------------------------------------------
// /history — Debate History page
// Client component because it reads from localStorage via useDebateHistory.
// ---------------------------------------------------------------------------

import { History } from "lucide-react";
import { useDebateHistory } from "@/hooks/useDebateHistory";
import { DebateHistoryList } from "@/components/debate/DebateHistoryList";

export default function HistoryPage() {
  const { debates, deleteDebate, clearHistory } = useDebateHistory();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Page header */}
      <div className="flex items-center gap-3 mb-10">
        <div className="h-10 w-10 rounded-xl bg-accent-muted border border-accent/20 flex items-center justify-center shrink-0">
          <History className="h-5 w-5 text-accent" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Debate History</h1>
          <p className="text-sm text-muted mt-0.5">
            Every debate you&apos;ve run, saved locally in your browser.
          </p>
        </div>
      </div>

      <DebateHistoryList
        debates={debates}
        onDelete={deleteDebate}
        onClear={clearHistory}
      />
    </div>
  );
}
