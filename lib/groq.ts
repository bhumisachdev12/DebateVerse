// ---------------------------------------------------------------------------
// lib/groq.ts — Groq client wrapper
//
// Implements the AIProvider interface from lib/ai-provider.ts.
// Uses llama-3.3-70b-versatile by default — fast, high-quality reasoning.
//
// Package: groq-sdk
// Docs:    https://console.groq.com/docs
// ---------------------------------------------------------------------------

import Groq from "groq-sdk";
import type { AIPrompt, AIGenerateOptions, AIProvider } from "./ai-provider";

// ─── Error class ─────────────────────────────────────────────────────────────

export class GroqClientError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "MISSING_API_KEY"
      | "EMPTY_RESPONSE"
      | "API_ERROR"
      | "INVALID_RESPONSE"
  ) {
    super(message);
    this.name = "GroqClientError";
  }
}

// ─── Client ───────────────────────────────────────────────────────────────────

const DEFAULT_MODEL   = "llama-3.3-70b-versatile";
const DEFAULT_TEMP    = 0.7;
const DEFAULT_TOKENS  = 1024;

export class GroqClient implements AIProvider {
  private readonly client: Groq;

  constructor(apiKey?: string) {
    const key = apiKey ?? process.env.GROQ_API_KEY;
    if (!key) {
      throw new GroqClientError(
        "GROQ_API_KEY is not set. " +
          "Add it to .env.local for development, or to your deployment " +
          "environment variables. Get a free key at: https://console.groq.com",
        "MISSING_API_KEY"
      );
    }
    this.client = new Groq({ apiKey: key });
  }

  async generateText(
    input: AIPrompt,
    options: AIGenerateOptions = {}
  ): Promise<string> {
    const {
      temperature    = DEFAULT_TEMP,
      maxOutputTokens = DEFAULT_TOKENS,
    } = options;

    const messages: Groq.Chat.ChatCompletionMessageParam[] = [];

    if (input.systemInstruction) {
      messages.push({ role: "system", content: input.systemInstruction });
    }
    messages.push({ role: "user", content: input.prompt });

    let completion: Groq.Chat.ChatCompletion;
    try {
      completion = await this.client.chat.completions.create({
        model: DEFAULT_MODEL,
        messages,
        temperature,
        max_tokens: maxOutputTokens,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Groq API request failed.";
      throw new GroqClientError(msg, "API_ERROR");
    }

    const text = completion.choices[0]?.message?.content;

    if (!text || text.trim() === "") {
      throw new GroqClientError(
        "Groq returned an empty response. " +
          "The model may have refused the prompt due to safety filters.",
        "EMPTY_RESPONSE"
      );
    }

    return text.trim();
  }
}
