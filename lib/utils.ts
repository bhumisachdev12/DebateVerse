// ---------------------------------------------------------------------------
// General-purpose utilities
// Keep these pure (no side effects, no framework imports) so they're
// trivially testable and reusable across server and client code.
// ---------------------------------------------------------------------------

/**
 * Truncates a string to `maxLength` characters and appends "…" if needed.
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 1) + "…";
}

/**
 * Formats a relative timestamp (e.g. "2 minutes ago").
 * Falls back to a locale date string for older dates.
 */
export function formatRelativeTime(date: Date): string {
  const now = Date.now();
  const diff = now - date.getTime();
  const seconds = Math.floor(diff / 1_000);
  const minutes = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);

  if (seconds < 60) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return date.toLocaleDateString();
}

/**
 * Generates a naive random ID.
 * Replace with crypto.randomUUID() in production.
 */
export function generateId(): string {
  return Math.random().toString(36).slice(2, 11);
}

/**
 * Delays execution by `ms` milliseconds (useful for simulating streaming).
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
