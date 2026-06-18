import Link from "next/link";
import { Zap } from "lucide-react";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

// ---------------------------------------------------------------------------
// HeroSection — above the fold, first impression.
//
// Design goals:
// - Immediate clarity: you know what DebateVerse is in 3 seconds
// - Energy: the gradient orbs create motion without animation overhead
// - Trust signal: "AI-powered" badge anchors the product category
// ---------------------------------------------------------------------------

export function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden pt-28 pb-20 sm:pt-36 sm:pb-28">
      {/* Background ambient orbs — pure CSS, no JS */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {/* Side A glow — blue, left */}
        <div className="absolute -top-40 -left-20 h-[600px] w-[600px] rounded-full bg-debate-sideA/10 blur-[120px]" />
        {/* Side B glow — red, right */}
        <div className="absolute -top-20 -right-20 h-[500px] w-[500px] rounded-full bg-debate-sideB/10 blur-[100px]" />
        {/* Accent center glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[400px] w-[800px] rounded-full bg-accent/5 blur-[80px]" />
        {/* Grid texture */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(#6d5acd 1px, transparent 1px), linear-gradient(to right, #6d5acd 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Category badge */}
        <div className="animate-fade-in opacity-0 [animation-delay:100ms]">
          <Badge variant="accent" className="mb-6 inline-flex">
            <Zap className="h-3 w-3" aria-hidden="true" />
            Multi-Agent AI Arena
          </Badge>
        </div>

        {/* Headline */}
        <h1 className="animate-fade-up opacity-0 [animation-delay:200ms] text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-foreground leading-[1.05]">
          <span className="block">{APP_NAME}</span>
          <span
            className="block mt-2 bg-gradient-to-r from-debate-sideA via-accent to-debate-sideB bg-clip-text text-transparent"
            aria-label={APP_TAGLINE}
          >
            {APP_TAGLINE}
          </span>
        </h1>

        {/* Sub-copy */}
        <p className="animate-fade-up opacity-0 [animation-delay:350ms] mt-6 max-w-2xl mx-auto text-lg text-foreground-secondary leading-relaxed">
          Watch AI agents with opposing viewpoints battle it out in structured debates.
          An independent AI judge scores each round and delivers a final verdict.
        </p>

        {/* CTAs */}
        <div className="animate-fade-up opacity-0 [animation-delay:500ms] mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button size="lg" className="w-full sm:w-auto animate-pulse-glow">
            <Zap className="h-4 w-4" aria-hidden="true" />
            Start a Debate
          </Button>
          <Link href="/arena">
            <Button variant="secondary" size="lg" className="w-full sm:w-auto">
              Watch Live Debates
            </Button>
          </Link>
        </div>

        {/* Social proof / stats row */}
        <div className="animate-fade-in opacity-0 [animation-delay:700ms] mt-16 flex flex-wrap items-center justify-center gap-8 text-sm text-muted">
          <Stat value="100+" label="Topics debated" />
          <Divider />
          <Stat value="3" label="AI debaters per arena" />
          <Divider />
          <Stat value="Real-time" label="Streaming responses" />
        </div>
      </div>
    </section>
  );
}

// ─── Internal helpers ────────────────────────────────────────────────────────

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <span className="block text-xl font-semibold text-foreground">{value}</span>
      <span className="text-xs text-muted">{label}</span>
    </div>
  );
}

function Divider() {
  return <span className="hidden sm:block h-8 w-px bg-border" aria-hidden="true" />;
}
