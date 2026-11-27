---
name: clip-mining
description: Pulls clip timestamps and exact quote text from a transcript only, scores clip potential, and flags clips that lose context. Use after any recorded episode, speech, or interview.
metadata:
  roster-id: S26
  team: experts21
---
# Transcript clip mining

## Output
```
CLIP CANDIDATES — <source title> (transcript link)
| # | Start–End | Speaker | Exact quote (verbatim from transcript) | Why it works | Context risk (low/med/high) | Suggested caption (≤ 12 words) |
```

## Rules
- **Verbatim only.** Copy quotes exactly from the transcript. Never tidy them into words the speaker didn't say. If the transcript looks wrong, flag `TRANSCRIPT CHECK`.
- Context risk is "high" if the clip could be read as the opposite of what the speaker meant, mentions a named person or company, or touches a sensitive topic.
- 30–90 seconds for social clips. One idea per clip.
- A human watches every clip in context before it is approved (docs/04).
