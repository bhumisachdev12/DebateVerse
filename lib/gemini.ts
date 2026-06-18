// ---------------------------------------------------------------------------
// lib/gemini.ts — reusable Gemini client
//
// Single integration point for all Google Gemini API calls in DebateVerse.
// Import `geminiClient` anywhere server-side; never import this in Client
// Components (no "use client" files) because it reads secret env vars.
//
// Package: @google/genai v2.x
// Docs:    https://ai.google.dev/gemini-api/docs
// ---------------------------------------------------------------------------

import { GoogleGenAI } from "@google/genai";

// ─── Types ────────────────────────────────────────────────────────────────────

/**
 * Options accepted by GeminiClient.generateText().
 */
export interface GeminiGenerateOptions {
  /**
   * The Gemini model to use.
   * Defaults to "gemini-2.0-flash" — fast, cost-effective, strong reasoning.
   * Other options: "gemini-1.5-pro", "gemini-2.0-flash-lite"
   */
  model?: string;
  /**
   * Sampling temperature (0 – 2).
   * Lower = more deterministic. Higher = more creative.
   * Defaults to 0.7.
   */
  temperature?: number;
  /**
   * Maximum number of output tokens.
   * Defaults to 1024.
   */
  maxOutputTokens?: number;
}

/**
 * A single prompt message sent to Gemini.
 * Extend to { role, parts } for multi-turn conversations in Phase 2.
 */
export interface GeminiPrompt {
  /** System instruction to set the model's persona/constraints */
  systemInstruction?: string;
  /** The user-facing prompt */
  prompt: string;
}

// ─── Error class ─────────────────────────────────────────────────────────────

/**
 * Typed error thrown by GeminiClient.
 * Always has a `code` for programmatic handling in API routes.
 */
export class GeminiClientError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "MISSING_API_KEY"
      | "EMPTY_RESPONSE"
      | "API_ERROR"
      | "INVALID_RESPONSE"
  ) {
    super(message);
    this.name = "GeminiClientError";
  }
}

// ─── GeminiClient class ───────────────────────────────────────────────────────

/**
 * Thin, typed wrapper around @google/genai.
 *
 * Design goals:
 * - One place to change if the SDK API changes
 * - One place to add retries, logging, rate-limiting
 * - Testable via constructor injection (pass a mock GoogleGenAI instance)
 */
export class GeminiClient {
  private readonly ai: GoogleGenAI;

  /**
   * @param apiKey  Gemini API key. Reads from GEMINI_API_KEY env var if not provided.
   *                Pass explicitly in tests to avoid env var dependency.
   */
  constructor(apiKey?: string) {
    const key = apiKey ?? process.env.GEMINI_API_KEY;

    if (!key) {
      throw new GeminiClientError(
        "GEMINI_API_KEY is not set. " +
          "Add it to .env.local for development, or to your deployment " +
          "environment variables. Get a key at: https://aistudio.google.com/app/apikey",
        "MISSING_API_KEY"
      );
    }

    this.ai = new GoogleGenAI({ apiKey: key });
  }

  /**
   * Sends a single-turn text prompt and returns the response string.
   *
   * @param input   System instruction (optional) + user prompt
   * @param options Model, temperature, token limit
   * @returns       Trimmed response text from the model
   *
   * @throws {GeminiClientError} on empty response or API failure
   */
  async generateText(
    input: GeminiPrompt,
    options: GeminiGenerateOptions = {}
  ): Promise<string> {
    const {
      model = "gemini-2.0-flash",
      temperature = 0.7,
      maxOutputTokens = 1024,
    } = options;

    // Build the contents array — @google/genai v2 expects this shape
    const contents = input.systemInstruction
      ? [
          { role: "user" as const, parts: [{ text: input.systemInstruction }] },
          { role: "model" as const, parts: [{ text: "Understood." }] },
          { role: "user" as const, parts: [{ text: input.prompt }] },
        ]
      : [{ role: "user" as const, parts: [{ text: input.prompt }] }];

    const response = await this.ai.models.generateContent({
      model,
      contents,
      config: {
        temperature,
        maxOutputTokens,
      },
    }).catch((sdkErr: unknown) => {
      // The @google/genai SDK throws its own ApiError class.
      // Wrap it as a GeminiClientError so callers have a consistent type to catch.
      const msg =
        sdkErr instanceof Error ? sdkErr.message : "Gemini API request failed.";
      throw new GeminiClientError(msg, "API_ERROR");
    });

    // Extract text from the response
    const text = response.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text || text.trim() === "") {
      throw new GeminiClientError(
        "Gemini returned an empty response. " +
          "The model may have refused the prompt due to safety filters.",
        "EMPTY_RESPONSE"
      );
    }

    return text.trim();
  }

  /**
   * Convenience wrapper: sends a plain string prompt without a system instruction.
   * Useful for quick one-off generations and prototyping.
   */
  async ask(prompt: string, options?: GeminiGenerateOptions): Promise<string> {
    return this.generateText({ prompt }, options);
  }
}

// ─── Lazy singleton ───────────────────────────────────────────────────────────
// Instantiated on first use so that importing this module at build time
// (e.g. in Next.js static analysis) doesn't throw if GEMINI_API_KEY isn't set.
//
// Usage:
//   import { geminiClient } from "@/lib/gemini";
//   const text = await geminiClient.generateText({ prompt: "..." });

let _instance: GeminiClient | null = null;

export function getGeminiClient(): GeminiClient {
  if (!_instance) {
    _instance = new GeminiClient();
  }
  return _instance;
}

/**
 * Pre-built singleton for convenient import.
 *
 * ⚠️  Server-side only. Do not import in Client Components.
 *
 * @example
 * import { geminiClient } from "@/lib/gemini";
 * const reply = await geminiClient.ask("Explain quantum entanglement simply.");
 */
export const geminiClient: GeminiClient = new Proxy({} as GeminiClient, {
  get(_target, prop) {
    return (...args: unknown[]) =>
      (getGeminiClient()[prop as keyof GeminiClient] as (...a: unknown[]) => unknown)(...args);
  },
});
