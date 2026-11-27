---
name: reporter-log-check
description: Checks knowledge/reporter-log.md for past pitches, angles, outcomes, and do-not-pitch notes before any outreach draft. Stops and flags a repeat. Use before drafting any pitch or reporter touch.
metadata:
  roster-id: S06
  team: experts21
---
# Reporter log check (no-repeat rule)

Run this **before** drafting any pitch, follow-up, podcast invitation, or relationship touch.

## Steps
1. Open `knowledge/reporter-log.md`. If it is missing or empty, say so in the draft header and continue with `LOG EMPTY — CANNOT CHECK REPEATS`.
2. Find the reporter by name and current outlet.
3. Check for:
   - **Same angle or same expert pitched before** → STOP. Output `REPEAT PITCH — DO NOT DRAFT` with the earlier entry's date, angle, and outcome.
   - **A do-not-pitch note or a stated preference** (for example "no phone calls" or "only data stories") → follow it, and cite it.
   - **Last contact under 14 days ago** without a reply → recommend waiting. Don't draft a new pitch.
   - **One follow-up already sent** → no second follow-up (docs/03: most journalists accept one follow-up).
4. Put the result in the draft header:
   `Reporter log: last contact <date> (<what>) · previously pitched this angle? N · notes: <...>`

## Never
- Edit the log yourself unless you are the reporter-relationship-manager or measurement-analyst agent. Others propose entries under `Proposed log entry:`.
