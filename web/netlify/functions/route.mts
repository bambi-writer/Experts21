// POST /api/route — "Ask the whole team", step 1.
// Morgan (the orchestrator) reads the question and decides which experts to bring in,
// with a self-contained brief for each. Returns JSON.
// Body: { question: string, everyone?: boolean }

import type { Config } from "@netlify/functions";
import { z } from "zod";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { checkAccess, errorResponse, getAgent, getClient, modelOptions, PublicError, readJson, ROSTER, systemBlocks } from "../lib/claude.ts";

const Plan = z.object({
  goal: z.string().describe("Which of the three goals this serves, in one line"),
  restatement: z.string().describe("The question restated in one or two sentences"),
  experts: z
    .array(
      z.object({
        agent: z.string().describe("Agent name exactly as listed in the roster, e.g. pitch-strategist"),
        brief: z.string().describe("Self-contained brief for this expert: the question, relevant facts, what to return"),
      }),
    )
    .describe("The experts to bring in, in the order they should appear"),
  note: z.string().describe("One line on why these experts"),
});

type Body = { question: string; everyone?: boolean };

export default async (req: Request) => {
  try {
    checkAccess(req);
    const { question, everyone } = await readJson<Body>(req);
    if (!question?.trim()) throw new PublicError(400, "Ask a question first.");
    const orchestrator = getAgent("orchestrator");

    const instructions = `# Routing step (web app)
You are planning, not answering. Read the Director's question and choose the experts, following your team-routing skill.
- ${
      everyone
        ? "The Director asked for every voice in the room: choose one expert from each group (strategy, media relations, expert assets, executive and social, podcasting, measurement, risk). That is 7 experts."
        : "Choose the fewest experts that cover the question: usually 2–4, never more than 5. Add fact-check-editor when the answer includes outward-facing drafts."
    }
- Use agent names exactly as listed in the roster below. Do not choose orchestrator or agent-architect.
- Each brief must stand on its own, because experts don't see this conversation. Include the Director's question word for word.
- The experts run in parallel, so don't ask one expert to wait for another.

# Roster
${ROSTER}`;

    const response = await getClient().beta.messages.parse({
      ...modelOptions(orchestrator.model, "low"),
      max_tokens: 8000,
      system: systemBlocks(orchestrator.system, instructions),
      messages: [{ role: "user", content: question.slice(0, 50_000) }],
      output_config: { effort: "low", format: betaZodOutputFormat(Plan) },
    });

    if (response.stop_reason === "refusal") throw new PublicError(422, "Claude declined to plan this request. Try rephrasing it.");
    const plan = response.parsed_output;
    if (!plan) throw new PublicError(502, "Morgan couldn't produce a plan. Try again.");

    // Keep only real agents, no duplicates, and respect the cap.
    const valid = new Set(ROSTER.split("\n").map((l) => l.slice(2).split(" ")[0]));
    const seen = new Set<string>();
    plan.experts = plan.experts
      .filter((e) => valid.has(e.agent) && !seen.has(e.agent) && seen.add(e.agent))
      .slice(0, everyone ? 8 : 5);
    if (!plan.experts.length) throw new PublicError(502, "Morgan didn't pick any experts. Try rephrasing the question.");

    return Response.json(plan);
  } catch (err) {
    return errorResponse(err);
  }
};

export const config: Config = { path: "/api/route" };
