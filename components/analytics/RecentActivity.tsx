// ---------------------------------------------------------------------------
// RecentActivity — last 5 debates with topic, winner badge, and timestamp.
// ---------------------------------------------------------------------------

import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Badge";
import { truncate, formatRelativeTime } from "@/lib/utils";
import type { DebateHistoryEntry } from "@/types/debate";

interface RecentActivityProps {
  debates: DebateHistoryEntry[];
  className?: string;
}

export function RecentActivity({ debates, className }: RecentActivityProps) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-background-elevated border border-border shadow-card p-5",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3 mb-5">
        <p className="text-xs text-muted uppercase tracking-widest font-medium">
          Recent Activity
        </p>
        {debates.length > 0 && (
          <Link
            href="/history"
            className="flex items-center gap-1 text-xs text-accent hover:text-accent-foreground transition-colors"
          >
            View all
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        )}
      </div>

      {debates.length === 0 ? (
        <p className="text-sm text-muted italic">No debates yet.</p>
      ) : (
        <ul className="space-y-3">
          {debates.map((entry) => {
            const isProWin = entry.judge.winner === "PRO";
            return (
              <li
                key={entry.id}
                className="flex items-start gap-3 py-2.5 border-b border-border/40 last:border-0 last:pb-0"
              >
                {/* Winner dot */}
                <span
                  className={cn(
                    "mt-0.5 h-2 w-2 rounded-full shrink-0",
                    isProWin ? "bg-debate-sideA" : "bg-debate-sideB"
                  )}
                  aria-hidden="true"
                />

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground leading-snug">
                    {truncate(entry.topic, 70)}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <Badge variant={isProWin ? "sideA" : "sideB"} className="text-[10px]">
                      {isProWin ? "🟢 Pro wins" : "🔴 Con wins"}
                    </Badge>
                    <span className="flex items-center gap-1 text-[11px] text-muted">
                      <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                      {formatRelativeTime(new Date(entry.createdAt))}
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
