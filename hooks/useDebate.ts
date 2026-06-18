"use client";

// ---------------------------------------------------------------------------
// useDebate
//
// Future hook for consuming a live debate session.
// Will wire up to server-sent events or WebSockets for real-time agent turns.
// Stub only for now — returns a typed shape so consumers can be written
// against the expected interface today.
// ---------------------------------------------------------------------------

import { useState } from "react";
import type { Debate } from "@/types";

interface UseDebateReturn {
  debate: Debate | null;
  isLoading: boolean;
  error: string | null;
}

export function useDebate(_debateId?: string): UseDebateReturn {
  const [debate] = useState<Debate | null>(null);
  const [isLoading] = useState(false);
  const [error] = useState<string | null>(null);

  // TODO: fetch debate, subscribe to real-time updates

  return { debate, isLoading, error };
}
