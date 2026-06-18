// ---------------------------------------------------------------------------
// lib/analytics.ts — pure computation over DebateHistoryEntry[]
//
// No framework imports. All functions are deterministic given the same input.
// ---------------------------------------------------------------------------

import type { DebateHistoryEntry } from "@/types/debate";

// ─── Output shape ─────────────────────────────────────────────────────────────

export interface TopicCount {
  topic: string;
  count: number;
}

export interface AnalyticsData {
  totalDebates: number;
  proWins: number;
  conWins: number;
  proWinPct: number;   // 0–100, rounded to 1 decimal
  conWinPct: number;
  avgLogic: number;          // 1 decimal place
  avgEvidence: number;
  avgPersuasiveness: number;
  avgConsistency: number;
  topTopics: TopicCount[];   // up to 5, sorted descending
  recentActivity: DebateHistoryEntry[]; // up to 5, newest first
}

// ─── Computation ──────────────────────────────────────────────────────────────

export function computeAnalytics(debates: DebateHistoryEntry[]): AnalyticsData {
  const total = debates.length;

  if (total === 0) {
    return {
      totalDebates: 0,
      proWins: 0,
      conWins: 0,
      proWinPct: 0,
      conWinPct: 0,
      avgLogic: 0,
      avgEvidence: 0,
      avgPersuasiveness: 0,
      avgConsistency: 0,
      topTopics: [],
      recentActivity: [],
    };
  }

  // Win counts
  const proWins = debates.filter((d) => d.judge.winner === "PRO").length;
  const conWins = total - proWins;

  // Win percentages
  const proWinPct = round1(( proWins / total) * 100);
  const conWinPct = round1((conWins / total) * 100);

  // Average scores
  const avgLogic          = round1(avg(debates.map((d) => d.judge.logic)));
  const avgEvidence       = round1(avg(debates.map((d) => d.judge.evidence)));
  const avgPersuasiveness = round1(avg(debates.map((d) => d.judge.persuasiveness)));
  const avgConsistency    = round1(avg(debates.map((d) => d.judge.consistency)));

  // Top topics — exact match after trim + lowercase normalisation
  const counts = new Map<string, { display: string; count: number }>();
  for (const d of debates) {
    const key = d.topic.trim().toLowerCase();
    const existing = counts.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(key, { display: d.topic.trim(), count: 1 });
    }
  }
  const topTopics: TopicCount[] = Array.from(counts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
    .map(({ display, count }) => ({ topic: display, count }));

  // Recent activity — history is already newest-first
  const recentActivity = debates.slice(0, 5);

  return {
    totalDebates: total,
    proWins,
    conWins,
    proWinPct,
    conWinPct,
    avgLogic,
    avgEvidence,
    avgPersuasiveness,
    avgConsistency,
    topTopics,
    recentActivity,
  };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums.reduce((s, n) => s + n, 0) / nums.length;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
