"use client";
// error.tsx MUST be a Client Component — Next.js requires it because
// error boundaries use React's componentDidCatch which is client-only.

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    // Log to an error reporting service in production (e.g. Sentry)
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
      <p className="text-5xl font-bold text-foreground-tertiary select-none">500</p>
      <h1 className="mt-4 text-2xl font-semibold text-foreground">Something went wrong</h1>
      <p className="mt-2 text-foreground-secondary max-w-sm">
        An unexpected error occurred. You can try again or return home.
      </p>
      <Button onClick={reset} size="md" className="mt-8">
        Try again
      </Button>
    </div>
  );
}
