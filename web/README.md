# Experts21 web app

Talk to your 27 experts in a browser: a sidebar with every agent (name, personality and model), a chat window, and an **Ask the whole team** option that routes your question through Morgan, the orchestrator.

- The agents, their skills and their knowledge folders are read from this repository **at build time**. Push a change to `main` and Netlify rebuilds the site with it.
- Claude is called only from **Netlify Functions**. Your API key stays on Netlify and never reaches the browser.
- Everything is **draft-only**. The app has no way to send, post or publish anything.

## Deploy it on Netlify (about 10 minutes)

### 1. Get an Anthropic API key
1. Go to https://console.anthropic.com and sign in (or create an account).
2. Open **Settings → API keys → Create key**, name it `experts21-netlify`, and copy it. You see it only once.
3. Recommended: under **Settings → Limits**, set a monthly spend limit.

### 2. Connect the repository to Netlify
1. Go to https://app.netlify.com and sign in with GitHub.
2. Click **Add new project → Import an existing project → GitHub**.
3. Authorize Netlify, then choose **bambi-writer/Experts21**. Private repositories work.
4. Leave the build settings as Netlify fills them in. They come from `netlify.toml` at the root of the repo:
   - Base directory: `web`
   - Build command: `npm run build`
   - Publish directory: `web/dist`
   - Functions directory: `web/netlify/functions`
5. Before you click **Deploy**, open **Add environment variables** (or do step 3 right after the first deploy).

### 3. Add your environment variables
In **Project configuration → Environment variables → Add a variable**:

| Key | Value | Notes |
|---|---|---|
| `ANTHROPIC_API_KEY` | your key from step 1 | **Required.** Tick "Contains secret values". Scope: Functions. |
| `ACCESS_PASSWORD` | a password you choose | **Strongly recommended.** Without it, anyone who finds your site's URL can use your API key. |

If you added the variables after the first deploy, go to **Deploys → Trigger deploy → Deploy project** so the functions pick them up.

### 4. Open your site
1. Open the URL Netlify shows, such as `https://your-site-name.netlify.app`.
2. Ask a question. If you set `ACCESS_PASSWORD`, the app asks for it once and remembers it in that browser.
3. Optional: rename the site under **Project configuration → General → Change project name**.

## Using it
- **One expert:** click a name in the sidebar and chat. Each expert answers in its own personality, after "reading" its knowledge folder.
- **Ask the whole team:** Morgan picks 2–4 experts and writes each a brief. The experts answer in parallel (you can open each card), then Morgan combines them into one answer that shows where the experts disagree.
- **Every voice in the room:** tick the box to get one expert from each group. This is slower and costs more.
- Conversations are saved **in your browser only**. Clear one with **Clear**.

## Updating the experts
Edit anything in `.claude/agents/`, `.claude/skills/`, `knowledge/` or `docs/` and push to `main`. Netlify rebuilds automatically, and the sidebar footer shows the build date.

## Good to know
- **Time limit:** Netlify stops a function after 60 seconds. Long single answers may stop early with a note. Ask the expert to "continue". "Ask the whole team" is split into separate steps (route → experts → combine), so each step stays under the limit.
- **Team mode is simpler than Claude Code.** Experts work in parallel and don't see each other's drafts, so the fact-checker can't check the others' work in the same round. Morgan merges the "Facts to verify" lists instead.
- **No tools in the web app:** experts can't browse the web or edit files here. They say so, and mark anything that needs a live source UNVERIFIED. Use Claude Code for that work.
- **Knowledge PDFs:** the text is extracted at build time. Images and screenshots inside PDFs aren't included.
- **Models:** `opus` → Claude Opus 5.5, `sonnet` → Claude Sonnet 5.5, `haiku` → Claude Haiku 5.5, following each agent's `model:` field (see `docs/agent-brains.md`). Opus and Sonnet use Anthropic's server-side refusal fallback.
- **Rough cost (estimate):** each expert reply sends that expert's instructions and files (about 9–18k tokens) plus your conversation. That's roughly $0.03–$0.08 for an Opus expert and $0.02–$0.04 for a Sonnet expert. A team question is usually $0.20–$0.50. Prompt caching lowers repeat messages. Check real usage in the Anthropic Console.

## Troubleshooting
| You see | Fix |
|---|---|
| "ANTHROPIC_API_KEY is not set" | Add the variable (step 3), then trigger a deploy. |
| "The Anthropic API key was rejected" | Re-copy the key into Netlify, with no spaces, then redeploy. |
| "Password required" | Enter the `ACCESS_PASSWORD` value. |
| "Rate limited" | Wait a minute, or check your limits in the Anthropic Console. |
| Build fails | Open the deploy log in Netlify. The build needs Node 22, which `netlify.toml` sets. |
| "The API isn't available" when running locally | Run with `netlify dev` (below), not `npm run dev`. |

## Run it on your own computer (optional)
```bash
npm install -g netlify-cli
```
```bash
cd Experts21 && echo "ANTHROPIC_API_KEY=your-key" > web/.env
```
```bash
netlify dev
```
Then open http://localhost:8888. Never commit `web/.env`; it is git-ignored.

## How it's built
- `web/scripts/build-agents.mjs` reads the agents, skills, knowledge folders and "Read first" files, and writes `src/generated/agents.json` (sidebar data only, no prompts) and `netlify/lib/generated/prompts.json` (system prompts, server-side only).
- `web/netlify/functions/chat.mts` (`/api/chat`): one expert, streamed.
- `web/netlify/functions/route.mts` (`/api/route`): Morgan picks experts and writes briefs (structured JSON).
- `web/netlify/functions/synthesize.mts` (`/api/synthesize`): Morgan combines the answers, streamed.
- `web/src/`: the React app (Vite).
