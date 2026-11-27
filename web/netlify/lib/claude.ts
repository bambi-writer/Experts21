// Shared server-side helpers for the Netlify Functions.
// The Anthropic API key is read from the ANTHROPIC_API_KEY environment variable
// on Netlify and never reaches the browser.

import Anthropic from "@anthropic-ai/sdk";
import type { BetaMessageParam, BetaTextBlockParam } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import data from "./generated/prompts.json" with { type: "json" };

type PromptEntry = { model: string; system: string };
const PROMPTS = data.prompts as Record<string, PromptEntry>;
export const ROSTER: string = data.roster;

// Each agent file sets a model family. These are the current model IDs for each family.
const MODEL_IDS: Record<string, string> = {
  opus: "claude-opus-5-5",
  sonnet: "claude-sonnet-5-5",
  haiku: "claude-haiku-5-5",
};

// Netlify stops a streaming function after 60 seconds. Stop a little earlier so we can tell the user.
const TIME_LIMIT_MS = 55_000;

export type Effort = "low" | "medium" | "high";
export type ChatTurn = { role: "user" | "assistant"; content: string };

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new PublicError(500, "ANTHROPIC_API_KEY is not set. Add it in Netlify: Site configuration → Environment variables.");
  }
  client ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return client;
}

export class PublicError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function getAgent(name: string): PromptEntry {
  const agent = PROMPTS[name];
  if (!agent) throw new PublicError(404, `Unknown agent: ${name}`);
  return agent;
}

/** Optional shared password. If ACCESS_PASSWORD is set on Netlify, every request must send it. */
export function checkAccess(req: Request): void {
  const required = process.env.ACCESS_PASSWORD;
  if (required && req.headers.get("x-access-password") !== required) {
    throw new PublicError(401, "Password required.");
  }
}

export async function readJson<T>(req: Request): Promise<T> {
  if (req.method !== "POST") throw new PublicError(405, "Use POST.");
  try {
    return (await req.json()) as T;
  } catch {
    throw new PublicError(400, "Body must be JSON.");
  }
}

export function errorResponse(err: unknown): Response {
  if (err instanceof PublicError) return Response.json({ error: err.message }, { status: err.status });
  return Response.json({ error: describeApiError(err) }, { status: 502 });
}

function describeApiError(err: unknown): string {
  if (err instanceof Anthropic.AuthenticationError) return "The Anthropic API key was rejected. Check ANTHROPIC_API_KEY in Netlify.";
  if (err instanceof Anthropic.RateLimitError) return "Rate limited by the Anthropic API. Wait a minute and try again.";
  if (err instanceof Anthropic.BadRequestError) return `The request was rejected: ${err.message}`;
  if (err instanceof Anthropic.APIError) return `Anthropic API error ${err.status ?? ""}: ${err.message}`;
  console.error(err);
  return "Something went wrong on the server. Check the function log in Netlify.";
}

/** Model-specific request options: current model ID, effort, and refusal fallbacks where supported. */
function modelOptions(family: string, effort: Effort) {
  const model = MODEL_IDS[family] ?? MODEL_IDS.sonnet;
  // Server-side refusal fallbacks are available on Opus 5.5 and Sonnet 5.5 (not Haiku 5.5).
  const fallback =
    model === MODEL_IDS.haiku ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const };
  return { model, output_config: { effort }, ...fallback };
}

/** The agent's system prompt, marked for prompt caching (it is large and identical on every turn). */
export function systemBlocks(system: string, extra?: string): BetaTextBlockParam[] {
  const blocks: BetaTextBlockParam[] = [{ type: "text", text: system, cache_control: { type: "ephemeral" } }];
  if (extra) blocks.push({ type: "text", text: extra });
  return blocks;
}

/**
 * Streams a Claude reply to the browser as Server-Sent Events:
 *   data: {"type":"text","text":"..."}      (repeated)
 *   data: {"type":"done","stopReason":"...","model":"..."}
 *   data: {"type":"error","message":"..."}
 */
export function streamReply(opts: {
  family: string;
  effort: Effort;
  system: BetaTextBlockParam[];
  messages: BetaMessageParam[];
  maxTokens?: number;
}): Response {
  const anthropic = getClient();
  const encoder = new TextEncoder();
  const abort = new AbortController();
  let timedOut = false;

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: object) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      const timer = setTimeout(() => {
        timedOut = true;
        abort.abort();
      }, TIME_LIMIT_MS);
      try {
        const stream = anthropic.beta.messages.stream(
          {
            ...modelOptions(opts.family, opts.effort),
            max_tokens: opts.maxTokens ?? 16000,
            system: opts.system,
            messages: opts.messages,
          },
          { signal: abort.signal },
        );
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            send({ type: "text", text: event.delta.text });
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          send({ type: "error", message: "Claude declined to answer this request. Try rephrasing it." });
        } else {
          send({ type: "done", stopReason: final.stop_reason, model: final.model });
        }
      } catch (err) {
        if (timedOut) {
          send({
            type: "error",
            message: "Stopped at Netlify's 60-second limit. Ask the expert to “continue”, or ask for a shorter answer.",
          });
        } else {
          send({ type: "error", message: describeApiError(err) });
        }
      } finally {
        clearTimeout(timer);
        controller.close();
      }
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(body, {
    headers: { "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-cache" },
  });
}

/** Turns the browser's chat history into API messages, trimming anything malformed. */
export function toMessages(history: ChatTurn[]): BetaMessageParam[] {
  const clean = history
    .filter((t) => (t.role === "user" || t.role === "assistant") && typeof t.content === "string" && t.content.trim())
    .slice(-40)
    .map((t) => ({ role: t.role, content: t.content.slice(0, 100_000) }));
  if (!clean.length || clean[clean.length - 1].role !== "user") {
    throw new PublicError(400, "The last message must be from you.");
  }
  while (clean.length && clean[0].role !== "user") clean.shift();
  return clean;
}

export { getClient, modelOptions };
