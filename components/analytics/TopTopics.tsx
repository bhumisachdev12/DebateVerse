// ---------------------------------------------------------------------------
// TopTopics — ranked list of most-debated topics with a frequency bar.
// ---------------------------------------------------------------------------

import { Hash } from "lucide-react";
import { cn } from "@/lib/cn";
import { truncate } from "@/lib/utils";
import type { TopicCount } from "@/lib/analytics";

interface TopTopicsProps {
  topics: TopicCount[];
  className?: string;
}

export function TopTopics({ topics, className }: TopTopicsProps) {
  const max = topics[0]?.count ?? 1;

  return (
    <div
      className={cn(
        "rounded-2xl bg-background-elevated border border-border shadow-card p-5",
        className
      )}
    >
      <p className="text-xs text-muted uppercase tracking-widest font-medium mb-5">
        Most Debated Topics
      </p>

      {topics.length === 0 ? (
        <p className="text-sm text-muted italic">No topics yet.</p>
      ) : (
        <ol className="space-y-3">
          {topics.map(({ topic, count }, i) => {
            const pct = Math.round((count / max) * 100);
            return (
              <li key={topic} className="flex items-center gap-3">
                {/* Rank */}
                <span
                  className="h-5 w-5 rounded-md bg-accent/10 border border-accent/20 flex items-center justify-center text-[10px] font-bold text-accent shrink-0"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>

                {/* Bar + label */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs text-foreground font-medium truncate">
                      {truncate(topic, 60)}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted shrink-0 tabular-nums">
                      <Hash className="h-3 w-3" aria-hidden="true" />
                      {count}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-border overflow-hidden">
                    <div
                      className="h-full rounded-full bg-accent transition-all duration-700"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
