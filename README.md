# Skyline Grants Tool

A single-tenant grant-matching tool, built against a **fictional test-fixture SME**
(Skyline Tech Collective) so the eligibility engine can be developed and validated
without waiting on real org data. See `PROJECT-PLAN.md` for the full scope.

**Where this sits in the plan:** past Milestone 2 (real-grant eligibility spike) —
most of §6's components now have a working, deterministic implementation. What's
deliberately not built is called out explicitly below; it isn't missing by
accident.

## Architecture (§6 of the plan)

- `src/profile/` — loads `config/sme-profile.yaml` behind one interface (§2.1 seam 2)
- `src/grants/` — the §5.1 grant record shape
- `src/ingestion/` — source adapter interface + pipeline (§6.1). Only `manualAdapter`
  (hand-modeled/fixture grants) is real. The NSW Grants Finder and
  business.gov.au/GrantConnect scraper adapters throw on purpose — see
  **Deliberately not built** below.
- `src/eligibility/` — deterministic rule evaluator emitting §5.5 verdict records (§6.3)
- `src/remediation/` — fixability classifier + aggregate "what one fix unlocks the most
  grants" view (§4.2.2, §6.4)
- `src/preflight/` — pre-submission checklist: eligibility verdict, mandatory documents,
  assessment-criterion word caps, deadline (§4.3, §6.7)
- `src/export/` — turns a verdict + pre-flight result into a human-readable export pack
  (markdown + JSON) to submit manually (§4.3, §6.8)
- `src/tracker/` — tracks application status and acquittal obligations/deadlines,
  file-backed at `data/tracker-state.json` (gitignored) (§4.5, §6.9)
- `src/policy/` — the single gate that reads a grant's AI/automation policy and decides
  whether the drafting assistant may run for it; fails closed on "unknown" (§6.11)
- `src/drafting/` — renders stored, already-decided facts into applicant-facing prose;
  gated by `src/policy`, and ships with a non-LLM template renderer since no model is
  wired up (§6, drafting assistant)
- `src/ranking/` — winnability scoring (§6.5) — not built yet

**Hard rule from the plan (§6):** the eligibility engine, remediation resolver,
pre-flight validator and export generator are all deterministic code — never an LLM
call. Only `src/drafting` may involve an LLM, and only to render reasons that
deterministic code already produced; it never invents a verdict or a fact.

## Deliberately not built

These are explicitly out of scope for this pass, not overlooked:

- **§4.4 portal autofill/auto-submit.** The plan itself flags this as the highest-risk
  component pending legal/ToU review (§9). `src/export` stops at "here's a pack a human
  submits," on purpose.
- **Live scraping adapters** (`nswFinderAdapter`, `grantConnectAdapter` in
  `src/ingestion/index.js`). Both throw with an explanation rather than silently
  returning nothing — building a scraper against a site whose terms of use haven't
  been checked (§9) isn't something to do unsupervised.
- **Live credentials** (ABN Lookup API key, portal secrets, an actual LLM API key for
  drafting). None are wired up anywhere in this codebase.

## Getting started

```bash
npm install
npm run dev                        # original placeholder-grant smoke test
node scripts/test-real-grants.js   # eligibility + remediation vs. 3 real, hand-modeled grants
node scripts/test-full-pipeline.js # ingestion → eligibility → preflight → export → tracker → policy → drafting
```

## Config

`config/sme-profile.yaml` is the fictional Skyline Tech Collective profile — same
*shape* as the real org's situation (Western Sydney, digital-skills social
enterprise, no confirmed DGR, mid-incorporation) but entirely invented identity.
Swap this out for a real profile later behind the same loader interface — nothing
else in the codebase should need to change (§2.1 seam 2).

## Real grant fixtures

`test-fixtures/grants/` hand-models 3 real grants from their published guidelines
(not synthetic data): MVP Ventures 2025-26 Round 3, Community Building Partnership
2026, and the City of Sydney Small Business Grant. Each file cites its source URL and
retrieval date, and is honest about facts the source didn't state (left `null`/`"unknown"`
rather than guessed — e.g. City of Sydney's close date and minimum insurance cover).

## Next step

Build `src/ranking/` (winnability scoring, §6.5), then revisit whether any of the
"deliberately not built" items above are ready to be picked up — that requires the
user to confirm ToU/legal status first, not a code decision.
