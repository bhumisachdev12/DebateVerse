// ---------------------------------------------------------------------------
// POST /api/debate — 3-round AI debate engine
//
// Request
//   Body: { "topic": "Should AI replace teachers?" }
//
// Success response (200)
//   {
//     "success": true,
//     "data": {
//       "topic": "...",
//       "rounds": {
//         "round1": { "pro": "...", "con": "..." },
//         "round2": { "pro": "...", "con": "..." },
//         "round3": { "pro": "...", "con": "..." }
//       },
//       "judge": {
//         "winner": "PRO" | "CON",
//         "logic": 1-10,
//         "evidence": 1-10,
//         "persuasiveness": 1-10,
//         "consistency": 1-10,
//         "reason": "..."
//       }
//     }
//   }
//
// Execution order
//   R1: Pro + Con openings   — PARALLEL  (independent)
//   R2: Pro + Con rebuttals  — PARALLEL  (each sees opponent's R1)
//   R3: Pro + Con closings   — PARALLEL  (each sees all prior rounds)
//   Judge                    — SEQUENTIAL (needs all 6 arguments)
//
// Memory model
//   Each agent receives a context block containing the full debate history
//   up to that point. This allows direct references to opponent's arguments.
//
// Error codes
//   400: INVALID_JSON | INVALID_BODY | MISSING_TOPIC | EMPTY_TOPIC | TOPIC_TOO_LONG
//   502: R1_PRO_ERROR | R1_CON_ERROR | R2_PRO_ERROR | R2_CON_ERROR |
//        R3_PRO_ERROR | R3_CON_ERROR | JUDGE_AGENT_ERROR | JUDGE_PARSE_ERROR
// ---------------------------------------------------------------------------

import { NextRequest, NextResponse } from "next/server";
import { getAIClient, AIProviderError } from "@/lib/ai-provider";
import {
  buildProOpeningSystemPrompt,
  buildConOpeningSystemPrompt,
  buildProRebuttalSystemPrompt,
  buildConRebuttalSystemPrompt,
  buildProClosingSystemPrompt,
  buildConClosingSystemPrompt,
  buildRoundUserPrompt,
  buildJudgeSystemPrompt,
  buildJudgeUserPrompt,
} from "@/lib/prompts";
import type { DebateResult, DebateRounds, JudgeResult } from "@/types/debate";
import type { ApiResponse } from "@/types/api";
import { MAX_TOPIC_LENGTH } from "@/lib/constants";

// ─── AI call config ───────────────────────────────────────────────────────────
// Model is an internal detail of each provider. Only temperature and token
// limits are passed here — provider-agnostic values.

const DEBATER_CONFIG = {
  temperature: 0.8,      // varied, confident advocacy
  maxOutputTokens: 380,  // ~220 word headroom above the 200-word limit
} as const;

const JUDGE_CONFIG = {
  temperature: 0.2,      // deterministic, consistent scoring
  maxOutputTokens: 400,  // longer than single-round — judge sees 6 arguments
} as const;

// ─── HTTP helpers ─────────────────────────────────────────────────────────────

function apiError(message: string, code: string, status: number): NextResponse<ApiResponse<never>> {
  return NextResponse.json({ success: false as const, error: { code, message } }, { status });
}

function apiSuccess<T>(data: T): NextResponse<ApiResponse<T>> {
  return NextResponse.json({ success: true as const, data }, { status: 200 });
}

// ─── Input validation ─────────────────────────────────────────────────────────

function validateBody(body: unknown): { topic: string } | NextResponse<ApiResponse<never>> {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return apiError("Request body must be a JSON object.", "INVALID_BODY", 400);
  }

  const { topic } = body as Record<string, unknown>;

  if (topic === undefined || topic === null) {
    return apiError(
      'Missing required field: "topic". Send { "topic": "your debate topic" }.',
      "MISSING_TOPIC",
      400
    );
  }
  if (typeof topic !== "string") {
    return apiError('"topic" must be a string.', "INVALID_TOPIC_TYPE", 400);
  }

  const trimmed = topic.trim();

  if (trimmed.length === 0) {
    return apiError('"topic" must not be empty or whitespace-only.', "EMPTY_TOPIC", 400);
  }
  if (trimmed.length > MAX_TOPIC_LENGTH) {
    return apiError(
      `"topic" must be ${MAX_TOPIC_LENGTH} characters or fewer (received ${trimmed.length}).`,
      "TOPIC_TOO_LONG",
      400
    );
  }

  return { topic: trimmed };
}

// ─── Judge response parser ────────────────────────────────────────────────────

function parseJudgeResponse(raw: string): JudgeResult {
  const cleaned = raw.replace(/```json\s*/gi, "").replace(/```\s*/gi, "").trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error(`Judge returned non-JSON output: "${cleaned.slice(0, 300)}"`);
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("Judge response is not a JSON object.");
  }

  const obj = parsed as Record<string, unknown>;

  const rawWinner = typeof obj.winner === "string" ? obj.winner.trim().toUpperCase() : null;
  if (rawWinner !== "PRO" && rawWinner !== "CON") {
    throw new Error(`Judge returned invalid winner: "${obj.winner}". Expected "PRO" or "CON".`);
  }

  function toScore(val: unknown): number {
    const n = Number(val);
    if (!isFinite(n) || isNaN(n)) return 5;
    return Math.min(10, Math.max(1, Math.round(n)));
  }

  return {
    winner: rawWinner,
    logic: toScore(obj.logic),
    evidence: toScore(obj.evidence),
    persuasiveness: toScore(obj.persuasiveness),
    consistency: toScore(obj.consistency),
    reason:
      typeof obj.reason === "string" && obj.reason.trim().length > 0
        ? obj.reason.trim()
        : "No reason provided.",
  };
}

// ─── Agent call helper ────────────────────────────────────────────────────────

async function callAgent(systemPrompt: string, userPrompt: string): Promise<string> {
  return getAIClient().generateText(
    { systemInstruction: systemPrompt, prompt: userPrompt },
    DEBATER_CONFIG
  );
}

// ─── Context builders ─────────────────────────────────────────────────────────
// These construct the memory block each agent receives.
// Agents only see what has been said before their turn — no lookahead.

function buildProRebuttalContext(topic: string, r1Pro: string, r1Con: string): string {
  return buildRoundUserPrompt(
    topic,
    `Round 1 — YOUR opening argument (Pro):\n${r1Pro}\n\nRound 1 — OPPONENT's opening argument (Con):\n${r1Con}`
  );
}

function buildConRebuttalContext(topic: string, r1Pro: string, r1Con: string): string {
  return buildRoundUserPrompt(
    topic,
    `Round 1 — OPPONENT's opening argument (Pro):\n${r1Pro}\n\nRound 1 — YOUR opening argument (Con):\n${r1Con}`
  );
}

function buildProClosingContext(
  topic: string,
  r1Pro: string, r1Con: string,
  r2Pro: string, r2Con: string
): string {
  return buildRoundUserPrompt(
    topic,
    `Round 1 — YOUR opening (Pro):\n${r1Pro}\n\n` +
    `Round 1 — Opponent's opening (Con):\n${r1Con}\n\n` +
    `Round 2 — YOUR rebuttal (Pro):\n${r2Pro}\n\n` +
    `Round 2 — Opponent's rebuttal (Con):\n${r2Con}`
  );
}

function buildConClosingContext(
  topic: string,
  r1Pro: string, r1Con: string,
  r2Pro: string, r2Con: string
): string {
  return buildRoundUserPrompt(
    topic,
    `Round 1 — Opponent's opening (Pro):\n${r1Pro}\n\n` +
    `Round 1 — YOUR opening (Con):\n${r1Con}\n\n` +
    `Round 2 — Opponent's rebuttal (Pro):\n${r2Pro}\n\n` +
    `Round 2 — YOUR rebuttal (Con):\n${r2Con}`
  );
}

// ─── Parallel agent runner ────────────────────────────────────────────────────

/**
 * Runs Pro and Con agents in parallel with Promise.allSettled.
 * Returns the two results or throws a typed error for the failing side.
 */
async function runParallelAgents(
  proSystem: string, proUser: string,
  conSystem: string, conUser: string,
  proErrorCode: string, conErrorCode: string
): Promise<{ pro: string; con: string }> {
  const [proResult, conResult] = await Promise.allSettled([
    callAgent(proSystem, proUser),
    callAgent(conSystem, conUser),
  ]);

  if (proResult.status === "rejected") {
    const err = proResult.reason as Error;
    const isProviderErr = err instanceof AIProviderError;
    throw Object.assign(
      new Error(err.message || "Pro AI failed."),
      { code: isProviderErr ? (err as AIProviderError).code : proErrorCode, httpStatus: 502 }
    );
  }
  if (conResult.status === "rejected") {
    const err = conResult.reason as Error;
    const isProviderErr = err instanceof AIProviderError;
    throw Object.assign(
      new Error(err.message || "Con AI failed."),
      { code: isProviderErr ? (err as AIProviderError).code : conErrorCode, httpStatus: 502 }
    );
  }

  return { pro: proResult.value, con: conResult.value };
}

// ─── Route handler ────────────────────────────────────────────────────────────

export async function POST(
  request: NextRequest
): Promise<NextResponse<ApiResponse<DebateResult>>> {

  // ── 1. Parse + validate ────────────────────────────────────────────────────
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Request body must be valid JSON.", "INVALID_JSON", 400);
  }

  const validation = validateBody(body);
  if (validation instanceof NextResponse) return validation;
  const { topic } = validation;

  // ── 2. Round 1 — Opening arguments (parallel) ──────────────────────────────
  let r1: { pro: string; con: string };
  console.log(`[/api/debate] R1 start  ${Date.now()}`);
  try {
    r1 = await runParallelAgents(
      buildProOpeningSystemPrompt(), buildRoundUserPrompt(topic),
      buildConOpeningSystemPrompt(), buildRoundUserPrompt(topic),
      "R1_PRO_ERROR", "R1_CON_ERROR"
    );
  } catch (err) {
    const e = err as Error & { code?: string; httpStatus?: number };
    console.error("[/api/debate] Round 1 failed:", e);
    return apiError(e.message, e.code ?? "R1_ERROR", e.httpStatus ?? 502);
  }

  console.log(`[/api/debate] R1 done   ${Date.now()}`);
  // ── 3. Round 2 — Rebuttals (parallel, each sees opponent's R1) ────────────
  let r2: { pro: string; con: string };
  try {
    r2 = await runParallelAgents(
      buildProRebuttalSystemPrompt(), buildProRebuttalContext(topic, r1.pro, r1.con),
      buildConRebuttalSystemPrompt(), buildConRebuttalContext(topic, r1.pro, r1.con),
      "R2_PRO_ERROR", "R2_CON_ERROR"
    );
  } catch (err) {
    const e = err as Error & { code?: string; httpStatus?: number };
    console.error("[/api/debate] Round 2 failed:", e);
    return apiError(e.message, e.code ?? "R2_ERROR", e.httpStatus ?? 502);
  }

  console.log(`[/api/debate] R2 done   ${Date.now()}`);
  // ── 4. Round 3 — Closing statements (parallel, each sees all prior rounds) ─
  let r3: { pro: string; con: string };
  try {
    r3 = await runParallelAgents(
      buildProClosingSystemPrompt(), buildProClosingContext(topic, r1.pro, r1.con, r2.pro, r2.con),
      buildConClosingSystemPrompt(), buildConClosingContext(topic, r1.pro, r1.con, r2.pro, r2.con),
      "R3_PRO_ERROR", "R3_CON_ERROR"
    );
  } catch (err) {
    const e = err as Error & { code?: string; httpStatus?: number };
    console.error("[/api/debate] Round 3 failed:", e);
    return apiError(e.message, e.code ?? "R3_ERROR", e.httpStatus ?? 502);
  }

  console.log(`[/api/debate] R3 done   ${Date.now()}`);
  // ── 5. Judge — evaluates all 6 arguments (sequential) ─────────────────────
  let judgeResult: JudgeResult;
  try {
    const judgeRaw = await getAIClient().generateText(
      {
        systemInstruction: buildJudgeSystemPrompt(),
        prompt: buildJudgeUserPrompt(topic, r1.pro, r1.con, r2.pro, r2.con, r3.pro, r3.con),
      },
      JUDGE_CONFIG
    );
    judgeResult = parseJudgeResponse(judgeRaw);
  } catch (err) {
    console.error("[/api/debate] Judge failed:", err);
    const isProviderErr = err instanceof AIProviderError;
    const isParseErr = err instanceof Error && err.message.startsWith("Judge returned");
    return apiError(
      err instanceof Error ? err.message : "Judge AI failed to deliver a verdict.",
      isProviderErr ? (err as AIProviderError).code : isParseErr ? "JUDGE_PARSE_ERROR" : "JUDGE_AGENT_ERROR",
      502
    );
  }

  // ── 6. Return structured result ────────────────────────────────────────────
  const rounds: DebateRounds = { round1: r1, round2: r2, round3: r3 };

  return apiSuccess<DebateResult>({ topic, rounds, judge: judgeResult });
}
