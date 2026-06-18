"use client";

// ---------------------------------------------------------------------------
// /analytics — Analytics Dashboard
// Client component: reads debate history from localStorage.
// ---------------------------------------------------------------------------

import { BarChart3, Swords, Trophy } from "lucide-react";
import { useDebateHistory } from "@/hooks/useDebateHistory";
import { computeAnalytics } from "@/lib/analytics";
import { StatCard } from "@/components/analytics/StatCard";
import { WinBar } from "@/components/analytics/WinBar";
import { ScoreGrid } from "@/components/analytics/ScoreGrid";
import { TopTopics } from "@/components/analytics/TopTopics";
import { RecentActivity } from "@/components/analytics/RecentActivity";

export default function AnalyticsPage() {
  const { debates } = useDebateHistory();
  const stats = computeAnalytics(debates);
  const hasData = stats.totalDebates > 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">

      {/* Page header */}
      <div className="flex items-center gap-3 mb-10">
        <div className="h-10 w-10 rounded-xl bg-accent-muted border border-accent/20 flex items-center justify-center shrink-0">
          <BarChart3 className="h-5 w-5 text-accent" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
          <p className="text-sm text-muted mt-0.5">
            Insights from your debate history.
          </p>
        </div>
      </div>

      {/* Empty state */}
      {!hasData && (
        <div className="text-center py-24 rounded-2xl bg-background-elevated border border-border">
          <div className="h-14 w-14 rounded-2xl bg-background border border-border flex items-center justify-center mx-auto mb-4">
            <BarChart3 className="h-6 w-6 text-muted" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-semibold text-foreground mb-2">
            No data yet
          </h2>
          <p className="text-sm text-muted max-w-xs mx-auto">
            Run a debate on the home page — your analytics will appear here
            automatically.
          </p>
        </div>
      )}

      {hasData && (
        <div className="space-y-6">

          {/* ── Row 1: top-level stats ── */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <StatCard
              label="Total Debates"
              value={stats.totalDebates}
              icon={Swords}
              accent="accent"
            />
            <StatCard
              label="Pro Wins"
              value={stats.proWins}
              subLabel={`${stats.proWinPct}% win rate`}
              icon={Trophy}
              accent="sideA"
            />
            <StatCard
              label="Con Wins"
              value={stats.conWins}
              subLabel={`${stats.conWinPct}% win rate`}
              icon={Trophy}
              accent="sideB"
            />
            <StatCard
              label="Avg Score"
              value={((stats.avgLogic + stats.avgEvidence + stats.avgPersuasiveness + stats.avgConsistency) / 4).toFixed(1)}
              subLabel="across all metrics"
              icon={BarChart3}
              accent="judge"
            />
          </div>

          {/* ── Row 2: win bar (full width) ── */}
          <WinBar
            proWins={stats.proWins}
            conWins={stats.conWins}
            proWinPct={stats.proWinPct}
            conWinPct={stats.conWinPct}
          />

          {/* ── Row 3: scores + topics ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ScoreGrid
              avgLogic={stats.avgLogic}
              avgEvidence={stats.avgEvidence}
              avgPersuasiveness={stats.avgPersuasiveness}
              avgConsistency={stats.avgConsistency}
            />
            <TopTopics topics={stats.topTopics} />
          </div>

          {/* ── Row 4: recent activity (full width) ── */}
          <RecentActivity debates={stats.recentActivity} />

        </div>
      )}

    </div>
  );
}
