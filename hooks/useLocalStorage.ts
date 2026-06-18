"use client";

// ---------------------------------------------------------------------------
// useLocalStorage
//
// Generic typed wrapper around localStorage. Useful for persisting UI prefs
// (e.g. last debate topic, theme overrides) without a server round-trip.
// ---------------------------------------------------------------------------

import { useState, useEffect, useCallback } from "react";

export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);

  // Read from storage on mount (client-only).
  // key is the only dep — we only want to re-read if the key changes.
  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item !== null) {
        setStoredValue(JSON.parse(item) as T);
      }
    } catch {
      // localStorage may be unavailable (SSR guard, private browsing, quota)
    }
  }, [key]);

  // useCallback ensures a stable reference across renders.
  // typeof check is safer than instanceof Function — the latter can fail
  // across iframe boundaries and with transpiled arrow functions in some envs.
  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      try {
        setStoredValue((prev) => {
          const valueToStore =
            typeof value === "function"
              ? (value as (prev: T) => T)(prev)
              : value;
          window.localStorage.setItem(key, JSON.stringify(valueToStore));
          return valueToStore;
        });
      } catch {
        // Silently fail — non-critical persistence
      }
    },
    [key]
  );

  return [storedValue, setValue];
}
