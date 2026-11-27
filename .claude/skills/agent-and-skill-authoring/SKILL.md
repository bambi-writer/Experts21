---
name: agent-and-skill-authoring
description: Rules and templates for creating or improving Claude Code subagents (.claude/agents/*.md) and skills (.claude/skills/<name>/SKILL.md) in this project. Use when adding, editing, or auditing agents or skills.
metadata:
  roster-id: S35
  team: experts21
---
# Agent and skill authoring (for the agent-architect)

Based on the official Claude Code docs: https://code.claude.com/docs/en/sub-agents and https://code.claude.com/docs/en/skills (read 2026-11-27). Re-check them before large changes.

## Subagent file: .claude/agents/<name>.md
- YAML frontmatter must start on line 1 with `---`. Only `name` (lowercase, hyphens, no `:`) and `description` are required.
- Fields used in this project: `name`, `description`, `tools` (allowlist), `skills` (preloaded, max 32 per agent), `memory` (`project` only where needed), `color`.
- **Tools policy (draft-only):** experts get `Read, Grep, Glob, WebSearch, WebFetch`. Record-keepers add `Write, Edit` and must write only inside `knowledge/` or `review-queue/`. **Never give any agent `Bash` or MCP tools** (email, Slack, social, calendar) because those could send or post. Only the orchestrator gets `Agent`.
- Every agent must preload the 5 guardrail skills: draft-labeling, source-citation, sensitive-topic-flagging, untrusted-content-handling, public-records-writing.
- Keep `description` short (one or two sentences: what it does and when to use it). Combined descriptions over about 15,000 tokens trigger a warning.
- The body is the system prompt. Include: mission, read-first files, what you do, what stays human, output, hand-offs.

## Skill file: .claude/skills/<name>/SKILL.md
- Frontmatter: `name` (matches folder), `description` (key use case first; description plus when_to_use is truncated at 1,536 characters).
- Background-only guardrail skills set `user-invocable: false`.
- **Do not** set `disable-model-invocation: true` on a skill an agent preloads. That blocks preloading.
- Body: purpose, steps, an exact output format, rules, and the docs/ source behind each rule.

## When creating or changing anything
1. Read CLAUDE.md, docs/expert-roster.md, and the existing agent/skill files first. Avoid duplicates.
2. Draft the change and explain *why* (which goal and which doc it serves).
3. Update every place it touches: the agent's `skills:` list, CLAUDE.md team table, docs/expert-roster.md, and the team-routing skill's routing map.
4. Validate: frontmatter parses, every skill named in an agent exists, names are unique.
5. Report the list of files changed. **Do not commit or push.** The Director reviews and pushes.
