// ---------------------------------------------------------------------------
// lib/ai-provider.ts — unified AI provider abstraction
//
// Defines the interface all clients must satisfy, a common error class used
// by the debate route, and the getAIClient() factory that selects the active
// provider at runtime.
//
// Priority: Ollama (default) → Groq → Gemini
//
//   Ollama  — always tried first; no API key required. Uses OLLAMA_BASE_URL
//             (default http://localhost:11434) and OLLAMA_MODEL (default qwen3:8b).
//             Connection errors surface as friendly messages at request time.
//   Groq    — used when GROQ_API_KEY is set and OLLAMA_BASE_URL is absent.
//   Gemini  — used when GEMINI_API_KEY is set and neither of the above apply.
// ---------------------------------------------------------------------------

import { OllamaClient, OllamaClientError } from "./ollama";
import { GroqClient, GroqClientError } from "./groq";
import { GeminiClient, GeminiClientError } from "./gemini";

// ─── Shared types ─────────────────────────────────────────────────────────────

export interface AIPrompt {
  systemInstruction?: string;
  prompt: string;
}

export interface AIGenerateOptions {
  temperature?: number;
  maxOutputTokens?: number;
}

export interface AIProvider {
  generateText(input: AIPrompt, options?: AIGenerateOptions): Promise<string>;
}

// ─── Unified error ────────────────────────────────────────────────────────────

export class AIProviderError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "MISSING_API_KEY"
      | "EMPTY_RESPONSE"
      | "API_ERROR"
      | "INVALID_RESPONSE"
      | "OLLAMA_NOT_RUNNING"
      | "MODEL_NOT_FOUND"
      | "TIMEOUT"
  ) {
    super(message);
    this.name = "AIProviderError";
  }
}

// ─── Factory ──────────────────────────────────────────────────────────────────

let _instance: AIProvider | null = null;

export function getAIClient(): AIProvider {
  if (_instance) return _instance;

  // ── 1. Ollama — default when OLLAMA_BASE_URL is configured OR no cloud keys ──
  const hasOllamaUrl  = Boolean(process.env.OLLAMA_BASE_URL);
  const hasCloudKey   = Boolean(process.env.GROQ_API_KEY || process.env.GEMINI_API_KEY);

  if (hasOllamaUrl || !hasCloudKey) {
    _instance = wrapOllama(new OllamaClient());
    return _instance;
  }

  // ── 2. Groq ────────────────────────────────────────────────────────────────
  if (process.env.GROQ_API_KEY) {
    try {
      _instance = wrapGroq(new GroqClient());
      return _instance;
    } catch (err) {
      if (err instanceof GroqClientError) {
        throw new AIProviderError(err.message, err.code);
      }
      throw err;
    }
  }

  // ── 3. Gemini fallback ────────────────────────────────────────────────────
  if (process.env.GEMINI_API_KEY) {
    try {
      _instance = wrapGemini(new GeminiClient());
      return _instance;
    } catch (err) {
      if (err instanceof GeminiClientError) {
        throw new AIProviderError(err.message, err.code);
      }
      throw err;
    }
  }

  // Should not reach here given the Ollama fallback above, but be explicit
  _instance = wrapOllama(new OllamaClient());
  return _instance;
}

// ─── Provider wrappers ────────────────────────────────────────────────────────
// Each wrapper re-throws provider-specific errors as AIProviderError so the
// debate route only ever catches one error type.

function wrapOllama(client: OllamaClient): AIProvider {
  return {
    async generateText(input: AIPrompt, options?: AIGenerateOptions) {
      try {
        return await client.generateText(input, options);
      } catch (err) {
        if (err instanceof OllamaClientError) {
          throw new AIProviderError(err.message, err.code);
        }
        throw err;
      }
    },
  };
}

function wrapGroq(client: GroqClient): AIProvider {
  return {
    async generateText(input: AIPrompt, options?: AIGenerateOptions) {
      try {
        return await client.generateText(input, options);
      } catch (err) {
        if (err instanceof GroqClientError) {
          throw new AIProviderError(err.message, err.code);
        }
        throw err;
      }
    },
  };
}

function wrapGemini(client: GeminiClient): AIProvider {
  return {
    async generateText(input: AIPrompt, options?: AIGenerateOptions) {
      try {
        return await client.generateText(input, options);
      } catch (err) {
        if (err instanceof GeminiClientError) {
          throw new AIProviderError(err.message, err.code);
        }
        throw err;
      }
    },
  };
}
