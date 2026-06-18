// ---------------------------------------------------------------------------
// lib/ollama.ts — Ollama local inference provider
//
// Uses Node's built-in `http` module directly — avoids Next.js's patched
// global fetch, which behaves differently for localhost requests in API routes.
//
// Default model: qwen3:8b (set via OLLAMA_MODEL env var)
//
// qwen3 and other reasoning models can emit <think>…</think> blocks.
// These are stripped before the text is returned to the debate engine.
//
// Env vars (read at call time, not constructor):
//   OLLAMA_BASE_URL  default: http://localhost:11434
//   OLLAMA_MODEL     default: qwen3:8b
// ---------------------------------------------------------------------------

import http from "http";
import type { AIProvider, AIPrompt, AIGenerateOptions } from "./ai-provider";

// ─── Error class ─────────────────────────────────────────────────────────────

export class OllamaClientError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "OLLAMA_NOT_RUNNING"
      | "MODEL_NOT_FOUND"
      | "TIMEOUT"
      | "EMPTY_RESPONSE"
      | "API_ERROR"
  ) {
    super(message);
    this.name = "OllamaClientError";
  }
}

// ─── Config ───────────────────────────────────────────────────────────────────

const DEFAULT_BASE_URL = "http://localhost:11434";
const DEFAULT_MODEL    = "qwen3:8b";
const TIMEOUT_MS       = 360_000;

// ─── Client ───────────────────────────────────────────────────────────────────

export class OllamaClient implements AIProvider {
  private get baseUrl(): string {
    return (process.env.OLLAMA_BASE_URL ?? DEFAULT_BASE_URL).replace(/\/$/, "");
  }

  private get model(): string {
    return process.env.OLLAMA_MODEL ?? DEFAULT_MODEL;
  }

  async generateText(
    input: AIPrompt,
    options: AIGenerateOptions = {}
  ): Promise<string> {
    const { temperature = 0.7, maxOutputTokens = 1024 } = options;

    const messages: { role: string; content: string }[] = [];
    if (input.systemInstruction) {
      messages.push({ role: "system", content: input.systemInstruction });
    }
    messages.push({ role: "user", content: input.prompt });

    const payload = JSON.stringify({
      model: this.model,
      messages,
      stream: false,
      think: false, // disable reasoning blocks for speed + clean output
      options: {
        temperature,
        num_predict: maxOutputTokens,
      },
    });

    const raw = await this.post("/api/chat", payload);
    const data = parseJson(raw, this.model);
    const text = (data.message?.content ?? "").trim();

    if (!text) {
      throw new OllamaClientError(
        "Ollama returned an empty response.",
        "EMPTY_RESPONSE"
      );
    }

    return stripThinkingBlocks(text);
  }

  // ── Low-level HTTP POST ────────────────────────────────────────────────────

  private post(path: string, body: string): Promise<string> {
    const baseUrl = this.baseUrl;

    // Parse the base URL to extract host and port
    let hostname = "127.0.0.1";
    let port = 11434;
    try {
      const u = new URL(baseUrl);
      hostname = u.hostname;
      port = u.port ? parseInt(u.port, 10) : 11434;
    } catch {
      // keep defaults
    }

    return new Promise((resolve, reject) => {
      const req = http.request(
        {
          method: "POST",
          hostname,
          port,
          path,
          headers: {
            "Content-Type": "application/json",
            "Content-Length": Buffer.byteLength(body),
          },
        },
        (res) => {
          if (res.statusCode === 404) {
            reject(
              new OllamaClientError(
                `Model '${this.model}' is not installed in Ollama. ` +
                  `Pull it with: ollama pull ${this.model}`,
                "MODEL_NOT_FOUND"
              )
            );
            res.resume();
            return;
          }

          const chunks: Buffer[] = [];
          res.on("data", (chunk: Buffer) => chunks.push(chunk));
          res.on("end", () => {
            clearTimeout(timer);
            const text = Buffer.concat(chunks).toString("utf8");
            if (res.statusCode && res.statusCode >= 400) {
              reject(
                new OllamaClientError(
                  `Ollama API error ${res.statusCode}: ${text.slice(0, 200)}`,
                  "API_ERROR"
                )
              );
            } else {
              resolve(text);
            }
          });
          res.on("error", reject);
        }
      );

      // Hard timeout — fires if no response arrives in time
      const timer = setTimeout(() => {
        req.destroy();
        reject(
          new OllamaClientError(
            `Ollama request timed out after ${TIMEOUT_MS / 1000}s. ` +
              "The model may still be loading — try again in a moment.",
            "TIMEOUT"
          )
        );
      }, TIMEOUT_MS);

      req.on("error", (err: NodeJS.ErrnoException) => {
        clearTimeout(timer);
        const isRefused =
          err.code === "ECONNREFUSED" || err.code === "ENOTFOUND";
        reject(
          new OllamaClientError(
            isRefused
              ? `Ollama is not running or unreachable at ${baseUrl}. ` +
                  "Start it with: ollama serve"
              : `Ollama connection error: ${err.message}`,
            "OLLAMA_NOT_RUNNING"
          )
        );
      });


      req.write(body);
      req.end();
    });
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

interface OllamaChatResponse {
  message?: { role: string; content: string };
  error?: string;
}

function parseJson(raw: string, model: string): OllamaChatResponse {
  try {
    return JSON.parse(raw) as OllamaChatResponse;
  } catch {
    throw new OllamaClientError(
      `Ollama returned unparseable JSON for model '${model}': ${raw.slice(0, 100)}`,
      "API_ERROR"
    );
  }
}

function stripThinkingBlocks(text: string): string {
  const stripped = text.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  return stripped || text;
}
