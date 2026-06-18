"use client";

// ---------------------------------------------------------------------------
// DebateInput — topic entry section
//
// Improvements in this version:
//   - Accepts currentTopic prop so parent can reset the field after "New Debate"
//   - Empty topic shows inline error instead of silently failing
//   - Input is larger on mobile (py-4 → py-[14px]) to meet 44px tap target
//   - Button stays full-width on xs screens, inset on sm+
//   - Keyboard: Enter submits, Escape clears
// ---------------------------------------------------------------------------

import { useState, useEffect, type FormEvent, type KeyboardEvent } from "react";
import { Zap, ArrowRight, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { MAX_TOPIC_LENGTH } from "@/lib/constants";

const EXAMPLE_TOPICS = [
  "Should AI replace teachers?",
  "Is remote work better than office work?",
  "Universal Basic Income",
  "Should social media be regulated?",
] as const;

interface DebateInputProps {
  onStart: (topic: string) => void;
  isLoading?: boolean;
  /** When parent resets, pass "" to clear the input */
  currentTopic?: string;
}

export function DebateInput({
  onStart,
  isLoading = false,
  currentTopic,
}: DebateInputProps) {
  const [topic, setTopic]     = useState(currentTopic ?? "");
  const [touched, setTouched] = useState(false);

  // Sync if parent resets the topic (e.g. "New Debate" button)
  useEffect(() => {
    if (currentTopic !== undefined) setTopic(currentTopic);
  }, [currentTopic]);

  const trimmed  = topic.trim();
  const isValid  = trimmed.length > 0 && trimmed.length <= MAX_TOPIC_LENGTH;
  const charsLeft = MAX_TOPIC_LENGTH - topic.length;
  const showError = touched && trimmed.length === 0;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!isValid || isLoading) return;
    onStart(trimmed);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      setTopic("");
      setTouched(false);
    }
  }

  function handleExample(example: string) {
    setTopic(example);
    setTouched(false);
    document.getElementById("debate-topic-input")?.focus();
  }

  return (
    <section
      id="start-debate"
      aria-labelledby="debate-input-heading"
      className="py-20 sm:py-24 border-t border-border"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Heading */}
        <div className="text-center mb-10">
          <h2
            id="debate-input-heading"
            className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight"
          >
            Start a New Debate
          </h2>
          <p className="mt-3 text-foreground-secondary leading-relaxed max-w-xl mx-auto">
            Enter any topic and watch AI agents debate both sides before an
            independent judge delivers a verdict.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>

          {/* ── Desktop layout: button inset inside input ── */}
          <div className="hidden sm:block">
            <div className="relative">
              <label htmlFor="debate-topic-input" className="sr-only">
                Debate topic
              </label>
              <input
                id="debate-topic-input"
                type="text"
                value={topic}
                onChange={(e) => { setTopic(e.target.value); setTouched(false); }}
                onBlur={() => setTouched(true)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                maxLength={MAX_TOPIC_LENGTH + 20}
                placeholder="Should AI replace teachers?"
                autoComplete="off"
                spellCheck="false"
                aria-describedby="topic-error topic-hint"
                aria-invalid={showError}
                className={cn(
                  "w-full px-5 py-4 pr-40 rounded-2xl",
                  "text-base text-foreground placeholder:text-muted",
                  "bg-background-elevated border",
                  "transition-all duration-200 outline-none",
                  showError
                    ? "border-debate-sideB/60 focus:border-debate-sideB/80"
                    : "border-border focus:border-accent/60 focus:shadow-glow-accent",
                  "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2">
                <Button
                  type="submit"
                  size="md"
                  disabled={!isValid || isLoading}
                  isLoading={isLoading}
                  aria-label="Start debate"
                >
                  {!isLoading && <Zap className="h-3.5 w-3.5" aria-hidden="true" />}
                  Start Debate
                </Button>
              </div>
            </div>
          </div>

          {/* ── Mobile layout: input + button stacked ── */}
          <div className="sm:hidden space-y-3">
            <label htmlFor="debate-topic-input-mobile" className="sr-only">
              Debate topic
            </label>
            <input
              id="debate-topic-input-mobile"
              type="text"
              value={topic}
              onChange={(e) => { setTopic(e.target.value); setTouched(false); }}
              onBlur={() => setTouched(true)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              maxLength={MAX_TOPIC_LENGTH + 20}
              placeholder="Should AI replace teachers?"
              autoComplete="off"
              spellCheck="false"
              aria-describedby="topic-error topic-hint"
              aria-invalid={showError}
              className={cn(
                "w-full px-4 py-[14px] rounded-2xl",
                "text-base text-foreground placeholder:text-muted",
                "bg-background-elevated border",
                "transition-all duration-200 outline-none",
                showError
                  ? "border-debate-sideB/60"
                  : "border-border focus:border-accent/60 focus:shadow-glow-accent",
                "disabled:opacity-50 disabled:cursor-not-allowed"
              )}
            />
            <Button
              type="submit"
              size="lg"
              disabled={!isValid || isLoading}
              isLoading={isLoading}
              className="w-full"
              aria-label="Start debate"
            >
              {!isLoading && <Zap className="h-4 w-4" aria-hidden="true" />}
              Start Debate
            </Button>
          </div>

          {/* Inline error */}
          {showError && (
            <p
              id="topic-error"
              role="alert"
              className="mt-2 flex items-center gap-1.5 text-xs text-debate-sideB"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Please enter a debate topic before starting.
            </p>
          )}

          {/* Character counter */}
          <div
            id="topic-hint"
            aria-live="polite"
            className={cn(
              "mt-2 text-right text-xs transition-opacity duration-200",
              charsLeft <= 40 ? "opacity-100" : "opacity-0 pointer-events-none",
              charsLeft <= 10 ? "text-debate-sideB" : "text-muted"
            )}
          >
            {charsLeft} characters remaining
          </div>
        </form>

        {/* Example topics */}
        <div className="mt-6">
          <p className="text-xs text-muted mb-3 text-center">Try an example</p>
          <div className="flex flex-wrap justify-center gap-2">
            {EXAMPLE_TOPICS.map((example) => (
              <ExampleChip
                key={example}
                label={example}
                isActive={topic === example}
                disabled={isLoading}
                onClick={() => handleExample(example)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── ExampleChip ─────────────────────────────────────────────────────────────

interface ExampleChipProps {
  label: string;
  isActive: boolean;
  disabled: boolean;
  onClick: () => void;
}

function ExampleChip({ label, isActive, disabled, onClick }: ExampleChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm",
        "border transition-all duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70",
        isActive
          ? "border-accent/60 text-accent-foreground bg-accent-muted"
          : "bg-background-elevated border-border text-foreground-secondary hover:border-accent/40 hover:text-foreground",
        disabled && "opacity-50 cursor-not-allowed pointer-events-none"
      )}
    >
      <ArrowRight
        className={cn(
          "h-3 w-3 flex-shrink-0",
          isActive ? "text-accent" : "text-muted"
        )}
        aria-hidden="true"
      />
      {label}
    </button>
  );
}
