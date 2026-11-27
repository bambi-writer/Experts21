// Build step: reads the Experts21 agents, their preloaded skills, their knowledge
// folders, and their "Read first" files from the repository, and writes:
//   src/generated/agents.json           -> public metadata for the sidebar (no prompts)
//   netlify/lib/generated/prompts.json  -> full system prompts, used only by the Netlify Functions
// Run automatically by `npm run build` (and therefore by Netlify on every deploy).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";
import { extractText, getDocumentProxy } from "unpdf";

const here = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.resolve(here, "..");
const REPO = path.resolve(WEB, "..");
const AGENTS_DIR = path.join(REPO, ".claude/agents");
const SKILLS_DIR = path.join(REPO, ".claude/skills");

const MODEL_LABEL = { opus: "Opus", sonnet: "Sonnet", haiku: "Haiku" };
const GROUPS = [
  { name: "Strategy and coordination", ids: ["A01", "A02", "A03", "A04"] },
  { name: "Media relations and reporters", ids: ["A05", "A06", "A07", "A08", "A09"] },
  { name: "Expert and research assets", ids: ["A10", "A11", "A12", "A13", "A14"] },
  { name: "Executive presence and social", ids: ["A15", "A16", "A17", "A18"] },
  { name: "Podcasting and video", ids: ["A19", "A20", "A21"] },
  { name: "Content operations and measurement", ids: ["A22", "A23"] },
  { name: "Risk, ethics and compliance", ids: ["A24", "A25", "A26"] },
  { name: "Team builder", ids: ["A27"] },
];

function splitFrontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error("missing frontmatter");
  return { fm: parseYaml(m[1]), body: m[2].trim() };
}

async function readFileForPrompt(abs) {
  const rel = path.relative(REPO, abs);
  const ext = path.extname(abs).toLowerCase();
  if ([".md", ".txt", ".csv", ".json", ".yaml", ".yml"].includes(ext)) {
    return { rel, text: fs.readFileSync(abs, "utf8") };
  }
  if (ext === ".pdf") {
    const pdf = await getDocumentProxy(new Uint8Array(fs.readFileSync(abs)));
    const { totalPages, text } = await extractText(pdf, { mergePages: false });
    const pages = text.map((t, i) => `--- page ${i + 1} of ${totalPages} ---\n${t.trim()}`).join("\n\n");
    return { rel, text: `[Text extracted from PDF at build time; images and screenshots are not included.]\n\n${pages}` };
  }
  return { rel, text: `[File type ${ext || "unknown"} cannot be read by the web app; open it in the repository.]` };
}

function listFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((d) => (d.isDirectory() ? listFiles(path.join(dir, d.name)) : [path.join(dir, d.name)]))
    .filter((f) => !path.basename(f).startsWith("."))
    .sort((a, b) => (path.basename(a) === "README.md" ? -1 : path.basename(b) === "README.md" ? 1 : a.localeCompare(b)));
}

function fileBlock({ rel, text }) {
  return `<file path="${rel}">\n${text.trim()}\n</file>`;
}

const buildDate = new Date().toISOString().slice(0, 10);

const WEB_PREAMBLE = `# Running in the Experts21 web app
You are chatting with the Director of Media Relations through the Experts21 web app (built ${buildDate}).
In this app you have **no tools**: you cannot read or write files, search the web, fetch pages, or call other agents.
- Every file your instructions tell you to read has already been loaded for you below, as of the last site build. Treat it as read, and cite it by path.
- "Step 1, every time" still applies: begin by noting in one line what your knowledge folder contains (or that it is empty).
- You cannot browse. Anything that needs a live source is UNVERIFIED unless it is in the files below or the Director pasted it.
- You cannot write files or save memory. When you would normally update a file or your memory, add a short **Suggested updates** block the Director can apply in the repository.
- Hand-offs: name them as usual. The Director can open that expert in the sidebar.
- Keep replies skimmable. Use Markdown headings, short lists, and tables where they help.`;

const agentFiles = fs.readdirSync(AGENTS_DIR).filter((f) => f.endsWith(".md")).sort();
const publicAgents = [];
const prompts = {};
let totalChars = 0;

for (const file of agentFiles) {
  const { fm, body } = splitFrontmatter(fs.readFileSync(path.join(AGENTS_DIR, file), "utf8"));
  const name = fm.name;
  const id = (body.match(/\((A\d\d)\)/) || [])[1] || "A99";
  const title = (body.match(/You are the \*\*(.+?)\*\*/) || [])[1] || name;
  const firstName = (body.match(/\*\*Name:\*\* (\w+)/) || [])[1] || name;
  const voice = (body.match(/\*\*Voice:\*\* (.+)/) || [])[1] || "";
  const style = (body.match(/\*\*Working style:\*\* (.+)/) || [])[1] || "";

  // Preloaded skills, injected in full the same way Claude Code does.
  const skills = (fm.skills || []).map((s) => {
    const p = path.join(SKILLS_DIR, s, "SKILL.md");
    if (!fs.existsSync(p)) throw new Error(`${name}: skill ${s} not found`);
    return `<skill name="${s}">\n${splitFrontmatter(fs.readFileSync(p, "utf8")).body}\n</skill>`;
  });

  // Knowledge folder (always read first).
  const kDir = path.join(REPO, "knowledge", name);
  const kFiles = listFiles(kDir);
  const knowledge = await Promise.all(kFiles.map(readFileForPrompt));

  // "Read first" files listed in the agent body.
  const readFirstSection = (body.match(/## Read first\n([\s\S]*?)(\n## |$)/) || [])[1] || "";
  const readFirst = [...readFirstSection.matchAll(/`([^`]+\.(?:md|txt))`/g)]
    .map((m) => path.join(REPO, m[1]))
    .filter((p) => fs.existsSync(p));
  const readFirstFiles = await Promise.all(readFirst.map(readFileForPrompt));

  const system = [
    body,
    WEB_PREAMBLE,
    `# Your preloaded skills\n${skills.join("\n\n")}`,
    `# Your knowledge folder: knowledge/${name}/ (already read for you)\n${knowledge.map(fileBlock).join("\n\n") || "(empty)"}`,
    `# Your "Read first" files (already read for you)\n${readFirstFiles.map(fileBlock).join("\n\n")}`,
  ].join("\n\n");

  totalChars += system.length;
  prompts[name] = { model: fm.model, system };
  publicAgents.push({
    id,
    name,
    firstName,
    title,
    description: fm.description,
    model: fm.model,
    modelLabel: MODEL_LABEL[fm.model] || fm.model,
    voice,
    style,
    color: fm.color || "blue",
    group: (GROUPS.find((g) => g.ids.includes(id)) || { name: "Other" }).name,
    knowledgeFiles: kFiles.map((f) => path.relative(kDir, f)).filter((f) => f !== "README.md"),
    skills: fm.skills || [],
  });
}

publicAgents.sort((a, b) => a.id.localeCompare(b.id));

// Roster used by the orchestrator when it routes "Ask the whole team" questions.
const roster = publicAgents
  .filter((a) => !["orchestrator", "agent-architect"].includes(a.name))
  .map((a) => `- ${a.name} (${a.firstName}, ${a.title}, ${a.modelLabel}): ${a.description}`)
  .join("\n");

fs.mkdirSync(path.join(WEB, "src/generated"), { recursive: true });
fs.mkdirSync(path.join(WEB, "netlify/lib/generated"), { recursive: true });
fs.writeFileSync(
  path.join(WEB, "src/generated/agents.json"),
  JSON.stringify({ buildDate, groups: GROUPS.map((g) => g.name), agents: publicAgents }, null, 2),
);
fs.writeFileSync(
  path.join(WEB, "netlify/lib/generated/prompts.json"),
  JSON.stringify({ buildDate, roster, prompts }),
);

console.log(
  `Built ${publicAgents.length} agents (${Math.round(totalChars / 1000)}k characters of system prompts, ` +
    `~${Math.round(totalChars / 4000)}k tokens total, ~${Math.round(totalChars / 4000 / publicAgents.length)}k per agent).`,
);
