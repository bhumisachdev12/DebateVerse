import { type HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

// ---------------------------------------------------------------------------
// Card — base surface component.
// Composed via sub-components (Card.Header, Card.Body, Card.Footer) for
// flexible layouts without prop drilling.
// ---------------------------------------------------------------------------

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Adds a subtle glow matching a debate side */
  glow?: "accent" | "sideA" | "sideB" | "none";
}

const glowMap = {
  accent: "shadow-glow-accent",
  sideA: "shadow-glow-sideA",
  sideB: "shadow-glow-sideB",
  none: "",
};

function CardRoot({ glow = "none", className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-background-elevated border border-border",
        "shadow-card",
        glowMap[glow],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

function CardHeader({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("px-6 pt-6 pb-4 border-b border-border/50", className)}
      {...props}
    >
      {children}
    </div>
  );
}

function CardBody({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-6 py-5", className)} {...props}>
      {children}
    </div>
  );
}

function CardFooter({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("px-6 pb-6 pt-4 border-t border-border/50", className)}
      {...props}
    >
      {children}
    </div>
  );
}

// Attach sub-components so callers use <Card>, <Card.Header>, etc.
export const Card = Object.assign(CardRoot, {
  Header: CardHeader,
  Body: CardBody,
  Footer: CardFooter,
});
