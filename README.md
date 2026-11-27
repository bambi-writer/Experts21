# Experts21

An AI drafting team for the Director of Media Relations and External Communications at a Florida public university's college of business. There are **27 Claude Code agents and 35 skills**. They **draft and prepare only**; a human reviews and sends everything.

**Goals:** more national media hits · three national reporters who call us first · a streamlined, well-timed communications ecosystem.

## Start here

| What | Where |
|---|---|
| How the team works and how to use it | [CLAUDE.md](CLAUDE.md) |
| Example prompts (orchestrator, one expert, whole team) | [docs/how-to-talk-to-your-experts.md](docs/how-to-talk-to-your-experts.md) |
| Each agent's model, name and personality | [docs/agent-brains.md](docs/agent-brains.md) |
| The expert roster and skills map | [docs/expert-roster.md](docs/expert-roster.md) |
| The research library (8 topic files plus sources) | [docs/README.md](docs/README.md) |
| The agents (27 files) | [.claude/agents/](.claude/agents/) |
| The skills (35 folders) | [.claude/skills/](.claude/skills/) |
| Shared knowledge base and per-agent folders | [knowledge/](knowledge/) |
| Daily review queue of drafts | [review-queue/](review-queue/) |
| **Web app** (chat with your experts in a browser, deploy on Netlify) | [web/README.md](web/README.md) |

## Quick start
1. Fill in `knowledge/priorities.md`, `knowledge/brand-rules.md` and `knowledge/central-comms-signoff.md`.
2. Open this project in Claude Code and ask: *"Use the orchestrator to …"*
