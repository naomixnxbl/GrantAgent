# Skyline Grants Tool

A single-tenant grant-matching tool, built against a **fictional test-fixture SME**
(Skyline Tech Collective) so the eligibility engine can be developed and validated
without waiting on real org data. See `PROJECT-PLAN.md` for the full scope.

**Where this sits in the plan:** Milestone 2 — WSTI profile + eligibility spike,
built against a hypothetical profile per §9's own risk-mitigation suggestion
("hand-model a couple of hypothetical contrasting profiles as test fixtures").

## Architecture (§6 of the plan)

Each folder under `src/` is one architecture component. Right now they're stubs —
the next real task is Milestone 2's remaining step: hand-model 3 real grants
(MVP Ventures, CBP 2026, City of Sydney Small Business Grant) as JSON files in
`test-fixtures/grants/`, then get the eligibility engine emitting real PASS/FAIL/
NEEDS-INPUT verdicts against them.

- `src/profile/` — loads `config/sme-profile.yaml` behind one interface (§2.1 seam 2)
- `src/grants/` — the §5.1 grant record shape
- `src/ingestion/` — source adapters + guidelines extractor (§6.1) — not built yet
- `src/eligibility/` — deterministic rule evaluator emitting §5.5 verdict records (§6.3)
- `src/remediation/` — fixability classifier + aggregate "what unlocks the most" view (§6.4)
- `src/ranking/` — winnability scoring (§6.5) — not built yet

**Hard rule from the plan (§6):** the eligibility engine, remediation resolver, and
ranking service are deterministic code — never an LLM call. An LLM may only render
a stored reason into friendlier prose later; it never decides a verdict.

## Getting started

```bash
npm install
npm run dev
```

## Config

`config/sme-profile.yaml` is the fictional Skyline Tech Collective profile — same
*shape* as the real org's situation (Western Sydney, digital-skills social
enterprise, no confirmed DGR, mid-incorporation) but entirely invented identity.
Swap this out for a real profile later behind the same loader interface — nothing
else in the codebase should need to change (§2.1 seam 2).

## Next step

Add the 3 hand-modeled grants to `test-fixtures/grants/` and get
`src/eligibility/index.js` emitting real verdicts against them. That's the rest
of Milestone 2.
