// ---------------------------------------------------------------------------
// StatCard — single metric tile: label, big number, optional sub-label.
// ---------------------------------------------------------------------------

import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

interface StatCardProps {
  label: string;
  value: string | number;
  subLabel?: string;
  icon: LucideIcon;
  /** Colour variant for the icon background */
  accent?: "accent" | "sideA" | "sideB" | "judge";
  className?: string;
}

const accentMap = {
  accent: {
    bg: "bg-accent/10 border-accent/20",
    icon: "text-accent",
  },
  sideA: {
    bg: "bg-debate-sideA/10 border-debate-sideA/20",
    icon: "text-debate-sideA",
  },
  sideB: {
    bg: "bg-debate-sideB/10 border-debate-sideB/20",
    icon: "text-debate-sideB",
  },
  judge: {
    bg: "bg-debate-judge/10 border-debate-judge/20",
    icon: "text-debate-judge",
  },
};

export function StatCard({
  label,
  value,
  subLabel,
  icon: Icon,
  accent = "accent",
  className,
}: StatCardProps) {
  const colors = accentMap[accent];

  return (
    <div
      className={cn(
        "rounded-2xl bg-background-elevated border border-border shadow-card p-5",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-muted uppercase tracking-widest font-medium mb-2">
            {label}
          </p>
          <p className="text-3xl font-bold text-foreground tabular-nums leading-none">
            {value}
          </p>
          {subLabel && (
            <p className="text-xs text-muted mt-1.5">{subLabel}</p>
          )}
        </div>
        <div
          className={cn(
            "h-10 w-10 rounded-xl border flex items-center justify-center shrink-0",
            colors.bg
          )}
          aria-hidden="true"
        >
          <Icon className={cn("h-5 w-5", colors.icon)} />
        </div>
      </div>
    </div>
  );
}
