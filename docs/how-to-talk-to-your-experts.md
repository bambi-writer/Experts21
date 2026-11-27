# How to Talk to Your Experts

A practical guide to asking the Experts21 team for help. There are three ways to ask:

1. **The whole team, through the orchestrator.** Use this for big or multi-part questions.
2. **One specific expert.** Use this when you know exactly who you need.
3. **A skill directly.** Use this for one repeatable task, such as a single pitch.

Whichever way you ask, every answer comes back as a **draft**. Nothing is ever sent, posted or scheduled by the agents. You review it and send it yourself.

---

## 1. Example prompts that bring several experts together

Copy, paste and change the details in brackets. The "Who the orchestrator will likely bring in" lists come from the routing map in the `team-routing` skill. The orchestrator makes the final call, so your actual mix may differ slightly.

### Example A: Turn new faculty research into national coverage
```
Use the orchestrator. Dr. [Name] in our Finance department just had a paper accepted on
[how rising property insurance premiums are pushing Florida homeowners to sell]. Paper link: [link].
I want national coverage within the next month. Give me one plan with: a plain-language summary
for the author to approve, the 5 best national reporters to pitch and why, two draft pitches,
a Dean LinkedIn post, and a recommended release date.
```
**Who the orchestrator will likely bring in:** `research-translator` (summary) → `faculty-expert-librarian` (confirms the expert card) → `media-intelligence-analyst` (reporter dossiers) → `pitch-strategist` (pitches) + `linkedin-strategist` / `dean-voice-advisor` (Dean post) + `managing-editor` (date, calendar check) → `fact-check-editor` (last).
**Goals served:** national hits, the streamlined ecosystem.

### Example B: Breaking news, now
```
Use the orchestrator, this is a rapid response. [The Fed just cut rates by half a point / A Category 4
hurricane is forecast to hit Tampa Bay on Thursday]. Should we engage? If yes, who is our best expert,
which reporters are covering it right now, and draft the "available now" notes. If it's sensitive,
tell me what to escalate and to whom.
```
**Who the orchestrator will likely bring in:** `rapid-response-editor` (lead) + `faculty-expert-librarian` (expert match) + `media-intelligence-analyst` (who's covering it). For a hurricane or anything involving harm, it also brings in `crisis-issues-advisor` and `central-comms-liaison`. `fact-check-editor` goes last.
**Goals served:** national hits, the three go-to reporters.
**Note:** the team flags disasters and tragedies as `SENSITIVE — HUMAN DECISION`. You decide whether to engage at all.

### Example C: Make progress on "three reporters who call me"
```
Use the orchestrator. Review my target reporter list and reporter log. For each of the 10 targets,
tell me their current relationship stage, the evidence for it, and one genuinely useful next touch
for this month (an expert, early data, or a podcast guest invitation). Draft the touches for the
three reporters closest to the "Calls us" stage, and make sure nobody gets an angle we've already pitched them.
```
**Who the orchestrator will likely bring in:** `reporter-relationship-manager` (lead) + `media-intelligence-analyst` (fresh dossiers) + `faculty-expert-librarian` (experts to offer) + `podcast-producer` (guest invitations) + `pitch-strategist` (touch drafts) → `fact-check-editor`.
**Goal served:** the three go-to reporters.

### Example D: Plan a season of the Dean's thought leadership
```
Use the orchestrator. Plan the Dean's next podcast season (8 episodes) as one connected thought-leadership
campaign on [Florida's economy in the age of AI]. For each episode, suggest a guest (at least two should be
national reporters from my target list), the news hook, and the spin-offs: Dean LinkedIn posts, clips, an
op-ed idea, and a web page. Put it all on one calendar that doesn't collide with central comms. Finish with
how we'll measure whether it worked.
```
**Who the orchestrator will likely bring in:** `podcast-producer` (lead) + `dean-voice-advisor` + `linkedin-strategist` + `video-clip-producer` + `op-ed-editor` + `managing-editor` (calendar and spin-offs) + `central-comms-liaison` (collisions) + `measurement-analyst` (how to measure).
**Goals served:** all three.

### What you get back
One combined answer in this shape:
- `DRAFT — DO NOT SEND` header
- The bottom line, with the recommendation first
- What each expert contributed
- Where the experts disagreed, and any decision you need to make
- The drafts in full
- Flags (`SENSITIVE`, `UNVERIFIED`, `CENTRAL COMMS SIGN-OFF?`), a `Facts to verify` list, and next steps that only a human can take

---

## 2. How to ask one specific expert

Name the agent in your message. Claude hands the request to that expert. Agent names are listed in `CLAUDE.md`.

**Plain language: just name the agent**
```
Have the pitch-strategist draft a pitch to [reporter name] at [outlet] about [our expert's take on tariffs and Florida ports].
```
```
Ask the faculty-expert-librarian who our three best experts on commercial real estate are.
```
```
Have the dean-voice-advisor build a draft Dean voice guide from these three transcripts: [paste or link].
```

**@-mention: to be sure that exact agent handles it**

Type `@`, then pick the agent from the list:
```
@"measurement-analyst (agent)" draft this quarter's one-page scorecard from the coverage log.
```

**A whole session with one expert**

Every message in the session goes to that agent:
```bash
claude --agent linkedin-strategist
```

**Which expert do I need?**

| If you need... | Ask... |
|---|---|
| A pitch | `pitch-strategist` |
| Background on a reporter | `media-intelligence-analyst` |
| The right faculty expert | `faculty-expert-librarian` |
| Help with breaking news | `rapid-response-editor` |
| Dean posts or remarks | `dean-voice-advisor` or `linkedin-strategist` |
| A podcast episode plan | `podcast-producer` |
| Numbers and reports | `measurement-analyst` |
| A fact check | `fact-check-editor` |
| Public records or policy questions | `compliance-advisor` |
| A new agent, or a better one | `agent-architect` |

---

## 3. How to ask the whole team

There are two ways to put a question to the whole team.

**Option 1: let the orchestrator choose (recommended)**

Ask a big question and say "use the orchestrator". It brings in only the experts it needs, usually 2–4.
```
Use the orchestrator. What are the three highest-impact things my team should do next quarter
to hit all three of my goals? Bring in whoever you need, and show me where the experts disagree.
```

**Option 2: ask for every voice in the room**

Use this for strategy reviews or annual planning, when you want a perspective from every area. It is slower and uses more of your plan's usage, so save it for big decisions.
```
Use the orchestrator and consult one expert from every group: strategy, media relations,
expert assets, executive and social, podcasting, measurement, and risk. Question: [Should we launch a
quarterly Florida business confidence index this spring?] Give me each group's view in two lines, then one combined
recommendation, the main risk, and the decision I need to make.
```

**A whole session as the team lead**

Every message goes through the orchestrator:
```bash
claude --agent orchestrator
```

---

## 4. Shortcuts: run a skill directly

For a single repeatable task, type `/` followed by the skill name.
```
/pitch-drafting [reporter] [story]
/expert-matching [topic]
/news-monitoring-digest
/scorecard-report
/episode-packet [guest]
```
The five guardrail skills (draft labeling, citations, sensitive-topic flags, untrusted content, public records) run in the background and don't appear in the `/` menu.

---

## Tips for better answers

- **Name the goal.** "This is for the three-reporter goal" helps the orchestrator choose the right experts.
- **Attach the source material.** Paste or link papers, transcripts and stories. The agents won't invent facts, so no source means an `UNVERIFIED` flag or a template.
- **Fill in the knowledge base first.** Answers improve as `knowledge/priorities.md`, `faculty-roster.md` and `reporter-log.md` fill up.
- **Record what you actually sent.** Tell the `reporter-relationship-manager` after each send, so nobody gets the same pitch twice.
- **Correct out loud.** "The Dean would never say 'synergy'" gets remembered by the `dean-voice-advisor`.

## What an agent should do with this

- When a request matches one of the example patterns above, use the expert mix listed as a starting point, then adjust.
- When a user asks for "the whole team", consult one expert from each group, keep each view short, and give one combined recommendation.
