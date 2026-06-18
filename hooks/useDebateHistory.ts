"use client";

import { useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { generateId } from "@/lib/utils";
import type { DebateHistoryEntry, DebateResult } from "@/types/debate";

const STORAGE_KEY = "debateverse:history";
const MAX_ENTRIES = 50;

export function useDebateHistory() {
  const [debates, setDebates] = useLocalStorage<DebateHistoryEntry[]>(
    STORAGE_KEY,
    []
  );

  const saveDebate = useCallback(
    (result: DebateResult) => {
      const entry: DebateHistoryEntry = {
        id: generateId(),
        topic: result.topic,
        rounds: result.rounds,
        judge: result.judge,
        createdAt: new Date().toISOString(),
      };
      setDebates((prev) => [entry, ...prev].slice(0, MAX_ENTRIES));
    },
    [setDebates]
  );

  const deleteDebate = useCallback(
    (id: string) => {
      setDebates((prev) => prev.filter((d) => d.id !== id));
    },
    [setDebates]
  );

  const clearHistory = useCallback(() => {
    setDebates([]);
  }, [setDebates]);

  return { debates, saveDebate, deleteDebate, clearHistory };
}
