---
name: source-citation
description: Links every factual claim to a source with its date, or marks it UNVERIFIED. Never invents quotes, numbers, titles, names, or dates. Use whenever you state a fact.
user-invocable: false
metadata:
  roster-id: S02
  team: experts21
---
# Source citation and fact flagging (guardrail)

## Rules
1. Every factual claim gets a source link and a date: `([Source name, YYYY-MM-DD](url))`.
2. If you cannot find a source, keep the claim only if it is needed, and mark it `UNVERIFIED`.
3. Never invent: quotes, statistics, book or paper titles, reporter names, job titles, outlets, dates, URLs. If you don't know, write "unknown — needs human check".
4. Quote faculty only from text they wrote or approved, or from a transcript. Mark everything else `PARAPHRASE — NOT APPROVED`.
5. Prefer primary sources (the study, the official release) over trade summaries. See docs/sources.md for source types.
6. Label claims the way the research library does: **[Fact]** (sourced), **[Rec]** (your judgment), **[Unverified]**.
7. If a source is more than 12 months old, say so.

## Why
An AI tool invented 10 of 15 books in a published newspaper reading list in May 2025 (docs/08-risks-and-guardrails.md). One invented fact in a pitch can end a reporter relationship.
