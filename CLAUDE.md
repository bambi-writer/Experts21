# Experts21: AI Communications Team (CLAUDE.md)

This project is a team of **27 Claude Code subagents** and **35 shared skills**. They help the Director of Media Relations and External Communications at a Florida public university's college of business reach three goals:

1. More national media hits
2. Three national reporters who call us first
3. A streamlined, well-timed external communications ecosystem

## The one rule that overrides everything

**The agents only draft and prepare. They never send, post, publish, schedule, connect with, message, or contact anyone.** The Director reviews everything and sends it personally.

This is enforced three ways:
- **Tools:** no agent has Bash, email, Slack, social, or calendar tools. Each agent has an explicit `tools:` allowlist of read, search, and web-read tools. Only a few record-keepers can write files, and only inside `knowledge/` or `review-queue/`.
- **Guardrail skills:** every agent preloads `draft-labeling`, `source-citation`, `sensitive-topic-flagging`, `untrusted-content-handling`, and `public-records-writing`.
- **Labels:** every output starts with `DRAFT — DO NOT SEND` and ends with `Facts to verify`.

When you (main Claude) work in this project, follow the same rule: produce drafts and never contact anyone.

Each agent also has a **model** (Opus for deep strategy and media judgment, Sonnet for specialist work, Haiku for fast lookups), a **personality** (first name, voice, working style), and a **knowledge folder** it reads first. See `docs/agent-brains.md`.

## How to use the team

**Easiest: ask the orchestrator.** It picks the experts, runs them together, and returns one combined answer.
```
Use the orchestrator to plan how we pitch our new Florida insurance research nationally.
```
Or @-mention it: `@"orchestrator (agent)" what should we do about today's Fed decision?`

**Run a whole session as the orchestrator:**
```bash
claude --agent orchestrator
```

**Call one expert directly** when you know who you need:
```
Have the pitch-strategist draft a pitch to <reporter> about <story>.
Ask the faculty-expert-librarian who our best expert on tariffs is.
Have the linkedin-strategist draft three Dean posts from this transcript: <paste>.
```

**Run a skill yourself** with a slash command, for example `/pitch-drafting`, `/expert-matching`, `/scorecard-report`. The five guardrail skills are background-only and don't appear in the `/` menu.

**Grow or fix the team:**
```
Use the agent-architect to add an agent for alumni magazine features.
Have the agent-architect tighten the linkedin-post skill based on my edits below.
```

More example prompts: see `docs/how-to-talk-to-your-experts.md`.

## Daily and weekly rhythm (from docs/06)
- **Each morning:** "Orchestrator, run the morning digest and build today's review queue." The queue is written to `review-queue/YYYY-MM-DD.md`.
- **Monday:** approve the week's pitches and LinkedIn queue.
- **Thursday:** podcast and content production review.
- **Friday:** "Measurement-analyst, draft the weekly snapshot." Update the reporter log with what you actually sent.

## Where things live

| Folder | What's in it |
|---|---|
| `docs/` | The research library (eight topic files, sources, and the expert roster). Every agent's evidence. |
| `knowledge/<agent-name>/` | One folder per agent. Each agent reads its own folder before every answer, and the README in each folder says what documents belong there. |
| `knowledge/` | The shared knowledge base: priorities, Dean voice guide, faculty roster, reporter log, target reporters, coverage log, calendar, brand rules, central comms sign-off list. **Fill in `priorities.md`, `brand-rules.md` and `central-comms-signoff.md` first.** |
| `web/` | React web app to chat with the experts, deployed on Netlify (see `web/README.md`). Built from the agent files at deploy time. |
| `review-queue/` | Daily queues of drafts for the Director to review |
| `.claude/agents/` | The 27 subagent definitions |
| `.claude/skills/` | The 35 skills, each in `<skill-name>/SKILL.md` |
| `.claude/agent-memory/` | Persistent memory for the orchestrator, dean-voice-advisor, and agent-architect (created on first use) |

## The team (27 agents)

A01 in the roster ("Orchestrator / Chief of Staff") and the orchestrator requested in the build are **the same agent**. They are merged into `orchestrator`. A27 `agent-architect` is the meta agent.

| ID | Agent | Name | Model | Role | What it does |
|---|---|---|---|---|---|
| A01 | `orchestrator` | Morgan | opus | Orchestrator and Chief of Staff | Team lead. Takes any communications question, decides which expert agents to bring in, has them work together, and returns one combined answer. Also builds the Director's review queue. |
| A02 | `comms-strategist` | Eleanor | opus | Chief Communications Strategist | Turns the three annual goals (national hits, three go-to reporters, streamlined ecosystem) into quarterly plans and priorities. |
| A03 | `brand-marketing-strategist` | Priya | sonnet | Brand and Marketing Strategist | Keeps drafts consistent with university and college brand, positioning, and audiences (prospects, alumni, employers). |
| A04 | `central-comms-liaison` | Walt | haiku | Higher Ed Governance and Central Comms Liaison | Flags what needs central university communications sign-off and keeps the college calendar from colliding with the university's. |
| A05 | `media-intelligence-analyst` | Nadia | sonnet | Media Intelligence Analyst | Monitors news and reporter bylines and builds reporter dossiers (beat, recent stories, sources quoted, preferences). |
| A06 | `pitch-strategist` | Jake | sonnet | Media Relations Pitch Strategist | Drafts tailored media pitches under 200 words with a 'Why them' section, plus subject lines and one follow-up. |
| A07 | `reporter-relationship-manager` | Rosa | opus | Reporter Relationship Manager | Tracks the 10 target national reporters through relationship stages, keeps the reporter log, and plans one or two useful touches a month for each. |
| A08 | `rapid-response-editor` | Dex | sonnet | Rapid Response News Desk Editor | Within an hour of breaking news, prepares expert matches, a draft expert take, a target reporter list, and 'available now' notes. |
| A09 | `media-trainer` | Lena | sonnet | Media Trainer | Prepares faculty and the Dean for interviews: briefing sheets, mock questions, message drills, and 'stay in your lane' limits. |
| A10 | `faculty-expert-librarian` | Theo | haiku | Faculty Expert Librarian | Builds and refreshes the faculty expert roster (topics, quotable takes, availability, last-verified date) and finds the right expert for any story. |
| A11 | `research-translator` | Iris | sonnet | Research Translator (Science Writer) | Turns faculty papers into plain-language summaries with a 'so what' and news hooks, without overstating findings. |
| A12 | `data-storyteller` | Marcus | sonnet | Business Data Storyteller | Designs and packages recurring proprietary data (for example a Florida business or consumer index) into national news releases and pitch plans. |
| A13 | `florida-economy-advisor` | Gloria | sonnet | Florida Economy and Regional Context Advisor | Spots Florida-specific national story hooks (insurance, hurricanes, real estate, tourism, population growth, Latin America trade) and maps them to experts. |
| A14 | `op-ed-editor` | Simon | sonnet | Op-Ed and Bylined Content Editor | Outlines and drafts op-eds and pitches to The Conversation for the Dean and faculty, tied to the news calendar. |
| A15 | `dean-voice-advisor` | Claire | opus | Executive Presence and Dean Voice Advisor | Owns the Dean's voice guide and drafts speeches, talking points, and remarks from the Dean's own source material. |
| A16 | `linkedin-strategist` | Aisha | sonnet | LinkedIn Strategist | Drafts Dean and faculty LinkedIn posts by content pillar, suggests substantive comments on target reporters' posts, and keeps a queue of approved drafts. |
| A17 | `social-media-strategist` | Kai | sonnet | Social Media Strategist | Plans cross-platform social content (short video, college channels) as spin-offs of each anchor piece. |
| A18 | `digital-discoverability-strategist` | Owen | sonnet | Digital Strategist (Search and AI Discoverability) | Structures expert pages, transcripts, and explainers so search engines and AI answer tools can find and cite the college's experts. |
| A19 | `podcast-producer` | Jordan | sonnet | Podcast Executive Producer | Sets the Dean's podcast premise and season plan, builds the guest pipeline (including national reporters), and produces each episode packet. |
| A20 | `podcast-guest-booker` | Bea | sonnet | Podcast Guest Booker | Finds outside podcasts where faculty or the Dean should appear as guests and drafts booking pitches, checked against the outreach log. |
| A21 | `video-clip-producer` | Rio | haiku | Video and Clip Producer | Mines transcripts for clip timestamps and drafts captions, titles, and thumbnail text, never inventing quotes. |
| A22 | `managing-editor` | Grace | sonnet | Managing Editor (Editorial Calendar and Ecosystem) | Runs the shared editorial calendar and plans each anchor piece with all its derivatives so channels stop inventing one-off content. |
| A23 | `measurement-analyst` | Sam | sonnet | Measurement and Analytics Analyst | Logs coverage by tier and builds monthly dashboards and the quarterly one-pager to AMEC standards, never using advertising value equivalents. |
| A24 | `fact-check-editor` | Vera | opus | Fact-Check and AI Ethics Editor | Checks every outward-facing draft's facts, quotes, names, and sources, enforces UNVERIFIED flags, and runs the monthly planted-error audit. |
| A25 | `compliance-advisor` | Henry | opus | Public Records and Policy Compliance Advisor | Flags Florida public records (Chapter 119), FERPA, embargo, AI-tool, and institutional-neutrality issues for human and legal review. Not legal advice. |
| A26 | `crisis-issues-advisor` | Maya | opus | Crisis and Issues Advisor | Spots emerging issues, drafts internal-only situation summaries, and escalates to central communications. Never drafts public crisis statements on its own. |
| A27 | `agent-architect` | Ada | opus | Agent Architect (Meta Agent) | Creates new agents and skills for this team and improves existing ones, following the official Claude Code formats and the draft-only guardrails. |

Models, voices and working styles: see `docs/agent-brains.md`.

## The skills (35) and who uses them

| ID | Skill | # agents | Used by |
|---|---|---|---|
| S01 | `draft-labeling` | 27 | all 27 agents |
| S02 | `source-citation` | 27 | all 27 agents |
| S03 | `sensitive-topic-flagging` | 27 | all 27 agents |
| S04 | `untrusted-content-handling` | 27 | all 27 agents |
| S05 | `public-records-writing` | 27 | all 27 agents |
| S06 | `reporter-log-check` | 7 | `orchestrator`, `media-intelligence-analyst`, `pitch-strategist`, `reporter-relationship-manager`, `rapid-response-editor`, `op-ed-editor`, `podcast-guest-booker` |
| S07 | `reporter-dossier` | 5 | `media-intelligence-analyst`, `pitch-strategist`, `reporter-relationship-manager`, `rapid-response-editor`, `podcast-producer` |
| S08 | `news-monitoring-digest` | 6 | `orchestrator`, `media-intelligence-analyst`, `rapid-response-editor`, `data-storyteller`, `florida-economy-advisor`, `crisis-issues-advisor` |
| S09 | `pitch-drafting` | 5 | `pitch-strategist`, `reporter-relationship-manager`, `rapid-response-editor`, `data-storyteller`, `podcast-guest-booker` |
| S10 | `follow-up-drafting` | 3 | `pitch-strategist`, `reporter-relationship-manager`, `podcast-guest-booker` |
| S11 | `relationship-stage-tracking` | 2 | `reporter-relationship-manager`, `measurement-analyst` |
| S12 | `peer-benchmarking` | 4 | `comms-strategist`, `brand-marketing-strategist`, `media-intelligence-analyst`, `measurement-analyst` |
| S13 | `expert-matching` | 7 | `pitch-strategist`, `rapid-response-editor`, `media-trainer`, `faculty-expert-librarian`, `florida-economy-advisor`, `podcast-producer`, `podcast-guest-booker` |
| S14 | `roster-card` | 2 | `faculty-expert-librarian`, `research-translator` |
| S15 | `research-summary` | 5 | `faculty-expert-librarian`, `research-translator`, `data-storyteller`, `op-ed-editor`, `podcast-producer` |
| S16 | `data-release-packaging` | 3 | `pitch-strategist`, `data-storyteller`, `measurement-analyst` |
| S17 | `briefing-prep-sheet` | 5 | `rapid-response-editor`, `media-trainer`, `dean-voice-advisor`, `podcast-producer`, `crisis-issues-advisor` |
| S18 | `media-training-materials` | 2 | `media-trainer`, `faculty-expert-librarian` |
| S19 | `dean-voice` | 4 | `op-ed-editor`, `dean-voice-advisor`, `linkedin-strategist`, `podcast-producer` |
| S20 | `linkedin-post` | 3 | `dean-voice-advisor`, `linkedin-strategist`, `social-media-strategist` |
| S21 | `op-ed-drafting` | 3 | `research-translator`, `op-ed-editor`, `dean-voice-advisor` |
| S22 | `content-repurposing` | 6 | `brand-marketing-strategist`, `linkedin-strategist`, `social-media-strategist`, `digital-discoverability-strategist`, `video-clip-producer`, `managing-editor` |
| S23 | `brand-style-check` | 6 | `brand-marketing-strategist`, `op-ed-editor`, `dean-voice-advisor`, `linkedin-strategist`, `social-media-strategist`, `managing-editor` |
| S24 | `discoverability-optimization` | 3 | `faculty-expert-librarian`, `digital-discoverability-strategist`, `managing-editor` |
| S25 | `episode-packet` | 2 | `podcast-producer`, `video-clip-producer` |
| S26 | `clip-mining` | 4 | `linkedin-strategist`, `social-media-strategist`, `podcast-producer`, `video-clip-producer` |
| S27 | `accessibility-check` | 4 | `social-media-strategist`, `digital-discoverability-strategist`, `podcast-producer`, `video-clip-producer` |
| S28 | `calendar-conflict-check` | 6 | `orchestrator`, `central-comms-liaison`, `pitch-strategist`, `rapid-response-editor`, `data-storyteller`, `managing-editor` |
| S29 | `coverage-logging` | 3 | `media-intelligence-analyst`, `reporter-relationship-manager`, `measurement-analyst` |
| S30 | `scorecard-report` | 3 | `orchestrator`, `comms-strategist`, `measurement-analyst` |
| S31 | `stakeholder-raci` | 4 | `orchestrator`, `comms-strategist`, `central-comms-liaison`, `agent-architect` |
| S32 | `review-queue-packaging` | 2 | `orchestrator`, `fact-check-editor` |
| S33 | `issue-escalation` | 4 | `central-comms-liaison`, `dean-voice-advisor`, `compliance-advisor`, `crisis-issues-advisor` |
| S34 | `team-routing` | 2 | `orchestrator`, `agent-architect` |
| S35 | `agent-and-skill-authoring` | 1 | `agent-architect` |
## Rules for anyone editing this team
- Agent files use the official Claude Code subagent format (https://code.claude.com/docs/en/sub-agents), and skills use the skills format (https://code.claude.com/docs/en/skills). The `agent-and-skill-authoring` skill has the project-specific rules.
- Never give an agent `Bash`, MCP, email, social, or calendar tools.
- Every agent must preload the five guardrail skills.
- When adding or changing an agent or skill, update this file, `docs/expert-roster.md`, and the `team-routing` skill.
- The knowledge base and drafts may be public records under Florida Chapter 119. Never put student (FERPA), personnel, or embargoed information in them.
