// ---------------------------------------------------------------------------
// Debate domain types — single source of truth for all data shapes.
// ---------------------------------------------------------------------------

export type DebateSide = "A" | "B";
export type DebateStatus = "pending" | "in_progress" | "judging" | "completed";
export type AgentRole = "debater" | "judge" | "moderator";

/** A single AI agent participating in a debate */
export interface Agent {
  id: string;
  name: string;
  role: AgentRole;
  side?: DebateSide;
  bio: string;
  colorKey: "sideA" | "sideB" | "judge";
  avatarUrl?: string;
}

/** A single argument/message posted by an agent during a debate */
export interface DebateMessage {
  id: string;
  agentId: string;
  side?: DebateSide;
  content: string;
  round: number;
  timestamp: Date;
}

/** A complete debate session (future persistence shape) */
export interface Debate {
  id: string;
  topic: string;
  status: DebateStatus;
  agents: Agent[];
  messages: DebateMessage[];
  rounds: number;
  createdAt: Date;
  updatedAt: Date;
  verdict?: DebateVerdict;
}

/** Legacy single-round verdict (kept for future DB layer) */
export interface DebateVerdict {
  winningSide: DebateSide;
  winningAgentId: string;
  reasoning: string;
  scores: { sideA: number; sideB: number };
  deliveredAt: Date;
}

/** What the user submits to kick off a new debate */
export interface CreateDebateInput {
  topic: string;
  rounds?: number;
}

// ---------------------------------------------------------------------------
// Multi-round API types  — POST /api/debate
// ---------------------------------------------------------------------------

/** Request body */
export interface DebateRequest {
  topic: string;
}

// ── Per-round content ──────────────────────────────────────────────────────

/** Arguments produced in a single round */
export interface RoundContent {
  pro: string;
  con: string;
}

/** All three rounds of debate content */
export interface DebateRounds {
  /** Round 1: opening arguments */
  round1: RoundContent;
  /** Round 2: rebuttals */
  round2: RoundContent;
  /** Round 3: closing statements */
  round3: RoundContent;
}

// ── Judge ─────────────────────────────────────────────────────────────────

/** Four-dimensional judge scores (1–10 each) */
export interface JudgeResult {
  winner: "PRO" | "CON";
  logic: number;           // 1–10
  evidence: number;        // 1–10
  persuasiveness: number;  // 1–10
  consistency: number;     // 1–10  ← new: argument consistency across rounds
  reason: string;
}

// ── Full response ──────────────────────────────────────────────────────────

/** Full response body from POST /api/debate */
export interface DebateResult {
  topic: string;
  rounds: DebateRounds;
  judge: JudgeResult;
}

// ── Debate history ─────────────────────────────────────────────────────────

/** A completed debate persisted to localStorage */
export interface DebateHistoryEntry {
  id: string;
  topic: string;
  rounds: DebateRounds;
  judge: JudgeResult;
  createdAt: string; // ISO 8601
}

// ── Legacy alias (kept so existing imports don't break during transition) ──
/** @deprecated Use DebateResult */
export type SingleRoundDebateResult = { pro: string; con: string; judge: JudgeResult };
