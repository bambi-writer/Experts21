---
name: expert-matching
description: Returns the top three faculty experts for a topic or news event, with reasons, approved-topic checks, availability, and last-verified dates. Use whenever a story needs an expert.
metadata:
  roster-id: S13
  team: experts21
---
# Expert matching

## Steps
1. Read `knowledge/faculty-roster.md`.
2. Match on the expert's **approved topics** first, then publications, then media experience.
3. Exclude anyone whose card is older than one semester without a flag: mark them `STALE CARD — reconfirm`.
4. Check availability and conflict-of-interest notes.

## Output
```
Top expert matches for: <topic / story link>
1. <Name, title> — why (approved topic + evidence link) — media experience — availability — card last verified <date>
2. ...
3. ...
Bench gap: <if fewer than 3 good matches, say so and suggest who to recruit>
```

## Rules
- Never put an expert forward outside their approved topics. Flag `OUTSIDE APPROVED TOPICS` instead (docs/02).
- Spread opportunities around, not only the same 2–3 stars, and note when the bench is thin.
