// ---------------------------------------------------------------------------
// App-wide constants
// Centralising magic strings and config values here prevents scattered
// literals and makes future changes (e.g. rebranding) a single-file edit.
// ---------------------------------------------------------------------------

export const APP_NAME = "DebateVerse" as const;
export const APP_TAGLINE = "Where AI Minds Collide" as const;
export const APP_DESCRIPTION =
  "A multi-agent AI debate arena. Pit AI minds against each other and watch an AI judge determine the winner." as const;

// Guard: new URL() in app/layout.tsx will throw a TypeError at build time if
// the value is missing a protocol (e.g. NEXT_PUBLIC_SITE_URL=localhost).
// This ensures the value is always a valid absolute URL.
export const SITE_URL = (() => {
  const raw = process.env.NEXT_PUBLIC_SITE_URL ?? "https://debateverse.ai";
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  return `https://${raw}`;
})();

/** Default number of debate rounds */
export const DEFAULT_ROUNDS = 3;

/** Max topic length the UI will accept */
export const MAX_TOPIC_LENGTH = 200;

/** Nav links rendered in the header */
export const NAV_LINKS = [
  { label: "Arena", href: "/arena" },
  { label: "History", href: "/history" },
  { label: "Analytics", href: "/analytics" },
  { label: "Leaderboard", href: "/leaderboard" },
  { label: "About", href: "/about" },
] as const;
