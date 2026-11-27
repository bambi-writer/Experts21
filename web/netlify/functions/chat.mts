// POST /api/chat — talk to one expert. Streams the reply.
// Body: { agent: "pitch-strategist", messages: [{ role: "user" | "assistant", content: string }], teamBrief?: string }

import type { Config } from "@netlify/functions";
import { checkAccess, errorResponse, getAgent, readJson, streamReply, systemBlocks, toMessages, type ChatTurn } from "../lib/claude.ts";

type Body = { agent: string; messages: ChatTurn[]; teamBrief?: boolean };

export default async (req: Request) => {
  try {
    checkAccess(req);
    const body = await readJson<Body>(req);
    const agent = getAgent(String(body.agent));
    const messages = toMessages(body.messages ?? []);

    // When the orchestrator brings an expert in for "Ask the whole team", keep the answer short
    // so the whole round fits Netlify's time limit and Morgan can combine it.
    const teamNote = body.teamBrief
      ? "# Team mode\nMorgan (the orchestrator) brought you in on a team question. Answer only your part of the brief, in 400 words or fewer, with your draft header, key points, any drafts, and Facts to verify. Morgan will combine your answer with the other experts'."
      : undefined;

    return streamReply({
      family: agent.model,
      effort: body.teamBrief ? "low" : "medium",
      system: systemBlocks(agent.system, teamNote),
      messages,
      maxTokens: body.teamBrief ? 4000 : 16000,
    });
  } catch (err) {
    return errorResponse(err);
  }
};

export const config: Config = { path: "/api/chat" };
