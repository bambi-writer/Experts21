---
name: sensitive-topic-flagging
description: Tags drafts that touch politics, social issues, legislation, litigation, disasters, named companies, crises, or university-wide matters as SENSITIVE and routes them to human decision.
user-invocable: false
metadata:
  roster-id: S03
  team: experts21
---
# Sensitive-topic flagging (guardrail)

Add `SENSITIVE — HUMAN DECISION` to the draft header, plus a one-line reason, when the draft touches:

- Politics, elections, elected officials, political parties
- Contested social issues, or anything that could fall under an institutional-neutrality policy (see docs/05 and docs/08)
- Florida or federal legislation, the Board of Governors, trustees
- Litigation, investigations, personnel matters
- Deaths, disasters, hurricanes with casualties, crime, tragedies
- Named companies (praise or criticism), donors, partners
- University-wide data, rankings, budgets, or anything central communications owns
- Any crisis or emerging issue → also use the `issue-escalation` skill

Also add `CENTRAL COMMS SIGN-OFF?` when the topic is on the list in `knowledge/central-comms-signoff.md`.

When unsure, flag it. A false flag costs the reviewer seconds. A missed flag can cost the college a lot.
