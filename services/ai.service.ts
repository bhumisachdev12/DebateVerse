// ---------------------------------------------------------------------------
// AIService — OpenAI client wrapper
//
// This service is the single integration point for all LLM calls.
// Route handlers and other services call this; they never import from "openai"
// directly. This means:
//   - Swapping providers = change this file only
//   - Adding retries / rate-limiting = change this file only
//   - Mocking in tests = replace this singleton
//
// IMPORTANT: This file runs exclusively on the server (imported only by
// API routes and server-side services). Never import it in Client Components.
// ---------------------------------------------------------------------------

import OpenAI from "openai";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AICompletionOptions {
  /** Defaults to "gpt-4o-mini" — fast and cost-effective for debate rounds */
  model?: string;
  /** Sampling temperature. Debaters use 0.8 for variety; judge uses 0.2 for consistency */
  temperature?: number;
  /** Max tokens in the completion */
  maxTokens?: number;
}

// ─── Singleton client ─────────────────────────────────────────────────────────
// The OpenAI client reads OPENAI_API_KEY from the environment automatically.
// We instantiate once at module load so the HTTP keep-alive pool is reused
// across requests in the same serverless function warm instance.

function createClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "OPENAI_API_KEY is not set. " +
      "Add it to .env.local for development or to your deployment environment variables."
    );
  }

  return new OpenAI({ apiKey });
}

// Lazy singleton — only instantiated when first used, so build-time
// imports of this module don't throw even without the env var.
let _client: OpenAI | null = null;
function getClient(): OpenAI {
  if (!_client) _client = createClient();
  return _client;
}

// ─── AIService ────────────────────────────────────────────────────────────────

export class AIService {
  /**
   * Sends a chat completion request and returns the response text.
   *
   * Throws an `AIServiceError` if:
   *   - OPENAI_API_KEY is missing
   *   - The API returns an error
   *   - The model returns an empty response
   */
  async complete(
    messages: ChatMessage[],
    options: AICompletionOptions = {}
  ): Promise<string> {
    const {
      model = "gpt-4o-mini",
      temperature = 0.7,
      maxTokens = 512,
    } = options;

    const response = await getClient().chat.completions.create({
      model,
      temperature,
      max_tokens: maxTokens,
      messages,
    });

    const content = response.choices[0]?.message?.content;

    if (!content) {
      throw new AIServiceError(
        "The model returned an empty response.",
        "EMPTY_RESPONSE"
      );
    }

    return content.trim();
  }

  /**
   * Streams a chat completion, yielding text chunks as they arrive.
   * Returns an AsyncGenerator for use with React streaming / SSE patterns.
   *
   * Phase 2 — not used by the single-round endpoint but ready for streaming UI.
   */
  async *stream(
    messages: ChatMessage[],
    options: AICompletionOptions = {}
  ): AsyncGenerator<string> {
    const { model = "gpt-4o-mini", temperature = 0.7, maxTokens = 512 } = options;

    const stream = await getClient().chat.completions.create({
      model,
      temperature,
      max_tokens: maxTokens,
      messages,
      stream: true,
    });

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) yield delta;
    }
  }
}

// ─── Custom error class ───────────────────────────────────────────────────────

export class AIServiceError extends Error {
  constructor(
    message: string,
    public readonly code: string
  ) {
    super(message);
    this.name = "AIServiceError";
  }
}

// ─── Singleton export ─────────────────────────────────────────────────────────
export const aiService = new AIService();
