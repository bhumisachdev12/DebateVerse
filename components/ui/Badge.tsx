import { type HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type BadgeVariant = "default" | "accent" | "sideA" | "sideB" | "judge" | "muted";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const badgeVariants: Record<BadgeVariant, string> = {
  default: "bg-background-elevated text-foreground-secondary border border-border",
  accent: "bg-accent-muted text-accent-foreground border border-accent/30",
  sideA: "bg-debate-sideA/10 text-debate-sideA border border-debate-sideA/30",
  sideB: "bg-debate-sideB/10 text-debate-sideB border border-debate-sideB/30",
  judge: "bg-debate-judge/10 text-debate-judge border border-debate-judge/30",
  muted: "bg-background text-muted-foreground border border-border/50",
};

export function Badge({ variant = "default", className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium",
        badgeVariants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
