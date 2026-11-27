---
name: review-queue-packaging
description: Bundles drafts into the Director's review queue in priority order with checklists, flags, and due times, and seeds the monthly planted-error audit. Use when collecting drafts for human review.
metadata:
  roster-id: S32
  team: experts21
---
# Review queue packaging and audit

## Queue file: review-queue/<YYYY-MM-DD>.md
```
REVIEW QUEUE — <date> · Items: n · Est. review time: m min
| # | Priority (Rapid/Today/This week) | Type | For | Agent | Flags | Due |
Then each item in full, in priority order, each with its draft-labeling header.
Reviewer checklist (docs/08) appended once at the end:
1 Every fact linked? Opened 2 links? 2 UNVERIFIED resolved? 3 Would they be glad to get this?
4 Sounds like us/the Dean, not a machine? 5 Sensitive/central-comms flags? 6 Confidential/embargoed? 7 OK in a public records release?
```

## Weekly cap
Respect `knowledge/priorities.md` → "Review cap" (default: 15 items/week). Over the cap → rank and hold the rest under "Not this week".

## Planted-error audit (anti-rubber-stamping)
Once a month, when `knowledge/priorities.md` says the audit is on, the fact-check-editor writes **one** deliberate, harmless error into a draft (for example a wrong date). It records the error only in `review-queue/audit-log.md`, which the Director agrees not to open until after review. The audit checks whether review catches it. Never plant an error in something that could go out unchecked. The error must be one the Director would catch before sending, and it is recorded beforehand.
