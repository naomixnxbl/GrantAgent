# Grants Tool — Project Plan & Scope

*Version 0.4 — 2026-07-30. Grounds every decision in Milestone 1 research (`research/01-grant-process-and-structure-nsw.md`). This is a living scope document, not a spec.*

*Changes in 0.2: **auto-submission moved from Non-Goals into scope** — capability area §4.4, submission schemas §5.3–5.4, submission engine, portal integrations §8, and the legal/ToU/credential risks §9.*

*Changes in 0.3: **v1 is single-tenant — WSTI only** (§2.1, §3, §5.2); generic multi-tenant deferred to v2. **Every verdict is explained** and **every FAIL comes with a remediation path** (§4.2, §5.5). Added the **AI-prohibited degradation path** (§4.4.1, §9).*

*Changes in 0.4: **§4.4 autofill and auto-submission deferred in full — out of MVP and out of v1**, staged as **L1 autofill → L2 auto-submit** after v1 ships (§4.4, §7 milestones 7–8). Autofill is retained as a wanted capability, not cut. **v1 ends at a validated export pack** (§4.3) and WSTI submits by hand. Schemas, seams and policy capture stay in place so the deferral costs nothing later.*

---

## 1. Vision

A tool that helps a specific business **research, filter, and apply** for grants matched to its brand and circumstances — turning grant-seeking from a manual, error-prone hunt into a guided pipeline: *discover → prove eligibility → draft to the criteria → track deadlines and acquittals.*

**Through v1 the pipeline ends at a validated export pack and WSTI submits by hand.** Autofilling the funder's portal, and eventually submitting into it, are wanted and planned — staged after v1 as §4.4 L1 and L2.

**v1 user: WSTI (Western Sydney Tech Innovators) — and only WSTI.** One business, one profile, hand-curated and deeply modelled. See §2.1.

**Later (v2): the same tool, generic** — any NSW SME or social enterprise brings its own profile. The v1 build is deliberately shaped so this is a widening, not a rewrite (§2.1, §7 milestone 9).

**Why now / why this wins:** NSW and the Commonwealth mandate standardised, machine-readable grant guidelines with a fixed minimum information set, and eligibility is a hard, automatable gate applied *before* any scoring. Existing recommenders (NSW finder personalisation pilot, business.gov.au questionnaire) stop at loose suggestions. None do eligibility *proof*, criterion-mapped drafting, deadline/acquittal tracking, or the 128-council + philanthropic long tail. That gap is the product.

The submission end is a second structural advantage, held in reserve: the application layer is **overwhelmingly one platform, SmartyGrants**, with a second concentration in the NSW GMS. Automating two portals would cover most of the NSW-relevant universe, including the council long tail. That is the §4.4 opportunity, deliberately deferred past v1 — but the half that needs no automation is claimed immediately, because the platform's own top submission-failure causes (exceeded field caps, wrong formatting, missing mandatory documents) are all mechanically preventable *before* the submit button, by validation alone (§4.3 pre-flight validator).

---

## 2. Goals & Non-Goals

### Goals
1. **Eliminate the #1 failure mode — ineligibility** — by mechanically screening a business profile against each grant's eligibility rule set (the tool's highest-certainty value).
2. **Rank by winnability, not just eligibility** — factor co-contribution burden, process archetype (speed vs polish), and realistic odds.
3. **Criterion-mapped drafting** — help the user write short-form, evidence-backed narrative to the funder's *exact* criterion wording.
4. **Deadline & acquittal tracking** — because unacquitted past grants are themselves an eligibility bar.
5. **First-class social-enterprise fork** — given entity type + DGR/ACNC status, tell the user which half of the funding universe is open, and surface auspicing / partnering workarounds.
6. **Make manual submission near-mechanical (v1)** — run the platform's own failure checks before it does, and hand WSTI a validated, correctly-ordered export pack so submitting by hand is transcription, not authoring.
6b. ***(Later)* Carry the application into the funder's portal** — autofill the drafted answers and assembled documents into SmartyGrants / NSW GMS (L1), and eventually submit on explicit authorisation well ahead of the deadline (L2). Wanted; staged after v1.
7. **Never give an unexplained verdict** — every grant WSTI sees carries the reason it was selected or excluded, cited to the specific criterion. Included and excluded alike (§4.2, §5.5).
8. **Turn every FAIL into a decision, not a dead end** — where ineligibility is fixable, say what WSTI would have to change, how long it takes, and whether it is worth it for that grant (§4.2).

### 2.1 Single-tenant by design (v1) — *new in v0.3*

**v1 serves WSTI only.** One business profile, curated by hand rather than captured through a signup flow, and treated as part of the tool's configuration rather than as user data.

*Why this is the right call:*
- **The profile stops being a guess.** WSTI's entity type, DGR/ACNC status, turnover, FTE, LGA and grant history can be verified once, properly, from documents. Eligibility precision — the core promise — depends entirely on profile accuracy, and single-tenant is the only way to get it exactly right early.
- **It kills the hardest scope.** No auth, no tenancy isolation, no per-tenant secrets, no onboarding UX, no support burden. All of that is real work that teaches nothing about whether the eligibility engine is any good.
- **WSTI is a genuinely hard case, which is a feature.** A Western Sydney social enterprise mid-conversion to Pty Ltd sits exactly on the fault lines the tool exists to handle: the DGR/ACNC fork, the auspicing question, entity-type churn. Build for the hard case and the easy ones follow.
- **Real usage, immediately.** WSTI applies for grants regardless. v1 either helps with that or it doesn't, and there's no cohort to hide behind.

*What "single-tenant" explicitly means:*
- One profile record. No user accounts, no tenant IDs, no login — the tool runs for WSTI, locally or on WSTI's own infrastructure.
- The profile lives in version-controlled config, reviewed like code. Changes to it are commits, with the source document cited.
- WSTI's own portal credentials, WSTI's own signatory. Nothing is shared or pooled.

*Three seams to keep clean so v2 is a widening and not a rewrite* — the discipline is cheap now and expensive to retrofit:
1. **Never hard-code WSTI facts into logic.** Rules read from the profile object; `if (dgr_endorsed)`, never `if (WSTI)`. Grant records and eligibility rules stay entirely business-agnostic — they describe the *grant*, and would be identical for any applicant.
2. **Keep the profile behind one interface.** A single loader returns the profile. In v1 it reads one config file; in v2 it reads a row. Nothing else in the codebase knows the difference.
3. **Don't build tenancy, but don't build anti-tenancy.** No global singletons holding profile state, no profile facts baked into cached grant records, no ABN hard-coded in a URL. Pass the profile in; don't reach for it.

*What is deliberately NOT built in v1:* auth, multi-tenant data isolation, self-serve onboarding, billing, per-tenant configuration UI, any "which business are you?" concept.

### Non-Goals (explicitly out of scope, at least initially)
- **Serving businesses other than WSTI (v1).** Deferred to v2, not abandoned — see §2.1 and §7. This is the largest single scope cut in the plan and the reason v1 is achievable.
- **Autofilling or auto-submitting into funder portals (MVP and v1).** *Changed in v0.4.* Deferred in full to §4.4 L1/L2, after v1 ships. Through v1 the tool produces a validated export pack and **WSTI submits by hand**. This is a sequencing decision, not a reversal of v0.2 — the schemas, seams and policy capture stay in the plan precisely so picking it up later is cheap.
- **Signing declarations on the user's behalf.** *(Applies from L2 onward; moot until then.)* Auto-submission is in scope; *auto-certification* is not. Forms require a named authorised person to certify truth, accuracy, and authority to submit. The tool captures that authorisation as a deliberate act by that person, per application — it never asserts it for them. (See §4.4 and §9.)
- **One-off / ad hoc / Ministerially-directed grants** — undiscoverable in advance by construction.
- **Full accounting / bookkeeping** — we read financial *facts* (turnover, FTE) into the profile; we don't replace the books.
- **Legal advice** — we surface entity/DGR structural facts and workarounds; we don't advise on restructuring.
- **Non-NSW-relevant grants** at launch — Commonwealth + NSW + NSW councils + national philanthropic that a NSW business can win. Other states deferred.

---

## 3. Users & Core Jobs

### 3.1 v1 — WSTI

**Western Sydney Tech Innovators**, a Western Sydney social enterprise delivering AI/tech capability workshops and technical consulting to local small businesses, partnered with YAEC, running programs out of WSSH. Mid-conversion toward a Pty Ltd structure.

| Role | Who | Job the tool must do for them |
|---|---|---|
| **Operator** | whoever runs the grant search | "Show me every grant WSTI can actually win right now, tell me why each one is in or out, and get the application submitted without a week of admin." |
| **Authorised signatory** | named person with authority to submit for WSTI | "I read exactly what's going to the funder, I sign the declarations, I click go." |

WSTI's specific circumstances shape the v1 build more than any generic persona would:
- **Social enterprise without (confirmed) DGR** — the single highest-leverage fact in the profile. It closes roughly half the philanthropic universe and makes the **auspicing / partner-with-letter-of-support** workaround a first-class v1 feature rather than a v1 nice-to-have.
- **Entity structure in flux (Pty Ltd conversion pending)** — the profile must model *current* structure and *planned* structure separately, because "eligible once you incorporate" is exactly the kind of actionable remediation §4.2 exists to surface. Some grants will flip from FAIL to PASS on conversion; that list is directly useful to WSTI's own timing decision.
- **Western Sydney LGA** — unlocks specific council grants and Western-Sydney-targeted state programs, and makes the SmartyGrants council long tail (§4.1) more valuable to WSTI than it would be generically. WSTI's own council should be crawled early, not left to the general long-tail crawl in milestone 6.
- **Capability-building / digital-skills delivery** — maps onto a recognisable funding theme (digital inclusion, small business capability, youth/community skills), which narrows the useful grant universe and makes hand-modelling tractable.
- **Small, volunteer-weighted team** — cost-to-apply is a real constraint, not an abstraction. Winnability ranking should weight effort heavily for WSTI.

Every one of these is read *from the profile*, not hard-coded (§2.1). They shape which capabilities get built first; they never shape the logic.

### 3.2 v2 — the generic target *(deferred)*

The personas v1 is built to widen into. Kept here so the data model doesn't accidentally exclude them:

| Persona | Structure | Primary job |
|---|---|---|
| **SME owner** (1–19 FTE, Pty Ltd) | Corporations Act company | "Which grants can I actually win, and help me apply without wasting a week." |
| **Social enterprise (trading)** | Pty Ltd / co-op, no DGR | "Show me what's open to me despite no DGR, and when I need an auspice/partner." |
| **Charitable social enterprise** | ACNC + DGR1 | "Match me to philanthropic + NFP grants; keep me eligible by tracking acquittals." |

WSTI sits closest to row 2 today. Shared job across all: *stop applying for grants they can't win, and stop losing winnable ones to writing/admin/submission failures.*

**The authorised signatory is a distinct actor** and must be modelled as one even at single-tenant scale: the named person with authority to submit on behalf of the organisation, who may not be the person drafting. Every submission is attributed to a signatory, never to "the account".

---

## 4. Scope — Capabilities

Grouped by the five verbs. **MVP** = must ship first; **v1** = fast-follow; **Later** = deferred.

### 4.1 Research / Discover
- **[MVP]** Ingest and normalise grant listings from the two broad, well-structured sources: **NSW Grants & Funding Finder** and **business.gov.au / GrantConnect**.
- **[MVP]** Grant detail records built from the **guidelines document** (the mandated ground truth), not just listing summaries.
- **[v1]** SmartyGrants-aware crawler for the **council long tail** (128 NSW councils, mostly on `*.smartygrants.com.au` subdomains).
- **[v1]** GrantConnect **Forecast Opportunities** (advance notice of not-yet-open grants) for planning.
- **[Later]** Philanthropic / social-enterprise funders (SEDI, WISE, Westpac Foundation, Australia Post, Equity Trustees) — thin, inconsistent docs; medium confidence.

### 4.2 Filter / Match
- **[MVP]** **WSTI profile** — hand-curated once (see §5.2), verified against source documents, seeded by **ABN Lookup** enrichment.
- **[MVP]** **Eligibility engine** — evaluate each grant's boolean rule set against the profile; produce a **hard PASS / FAIL / NEEDS-INPUT** verdict.
- **[MVP]** **Reason for every verdict — included *and* excluded** *(new in v0.3).* No grant appears or disappears without an explanation. See below.
- **[MVP]** **Remediation path on every FAIL** *(new in v0.3).* Where ineligibility is fixable, say what would fix it. See below.
- **[MVP]** **Winnability ranking** — layer co-contribution burden, process archetype, effective cost-to-apply, and proxy odds (pool ÷ typical grant) on top of eligibility.
- **[v1→MVP for WSTI]** **Social-enterprise fork** — flag the closed half of the universe and recommend auspicing / partner-with-letter-of-support where guidelines permit. *Promoted: WSTI is a social enterprise without confirmed DGR, so this is central to its results rather than an edge case (§3.1).*
- **[v1]** Saved grants / shortlist (table stakes — both existing recommenders have it).

#### 4.2.1 Reasons — every verdict is explained *(new in v0.3)*

**Rule: the tool never silently drops a grant.** An unexplained exclusion is indistinguishable from a bug, and a user who can't see the reasoning can't trust — or correct — the result. Excluded grants stay visible and browsable, collapsed by default, with their reason attached.

Every grant carries a **verdict** plus a **reason set** (schema in §5.5):

| Verdict | Meaning | What the reason must say |
|---|---|---|
| **PASS** | Every eligibility rule satisfied | Which rules were checked and the profile fact that satisfied each — *"Eligible: ACNC-registered ✓ (profile: ACNC status), NSW-based ✓ (LGA: …), turnover under $2m ✓ ($X, FY25)"* |
| **FAIL** | At least one rule definitively not met | **The specific failing criterion, quoted in the guidelines' own words**, the profile fact that contradicts it, the guidelines clause reference, plus remediation (§4.2.2) |
| **NEEDS-INPUT** | Cannot decide — profile gap or ambiguous guideline | Exactly which fact is missing and where to get it, or which guideline clause is ambiguous and what to check. Never dressed up as a PASS or a FAIL. |

Requirements that make reasons trustworthy rather than decorative:
- **Cite the rule, not a paraphrase.** Quote the criterion text and link the guidelines clause + revision date. Paraphrase is where silent errors hide.
- **Cite the profile fact and its provenance** — the value, the field, and where it came from (ABN Lookup / FY25 P&L / manual entry) with its date. A verdict resting on a stale turnover figure should look stale.
- **Report *all* failing criteria, not just the first.** Short-circuiting the evaluator hides the fact that a grant fails three ways, which is decision-relevant: one fixable failure is worth chasing, three usually aren't.
- **Separate hard from soft.** A statutory bar (wrong entity type) and a soft mismatch (project theme is a stretch) are different animals. Never render them identically.
- **Reasons are generated by the deterministic evaluator, not the LLM.** An LLM may render a reason into friendlier prose *from* the structured reason set; it never invents the reason. Same boundary as §6.
- **Include near-misses prominently.** Grants failing on exactly one fixable criterion are the highest-value output of the whole engine — surface them as their own section, not buried among the excluded.

#### 4.2.2 Remediation — what WSTI can do about a FAIL *(new in v0.3)*

**Rule: a FAIL is a finding, not a verdict on the business.** Where ineligibility is fixable, the tool says what would fix it. This is where a single-tenant tool earns its keep: with one known profile, remediation can be concrete and prioritised rather than generic advice.

Each failing criterion is classified by **fixability**:

| Class | Meaning | Example (WSTI-shaped) | Output |
|---|---|---|---|
| **Immediate** | Fixable now, hours–days, admin only | Missing Certificate of Currency at required cover; ABN details out of date; no MyGovID/RAM linkage | The action, and that it unblocks this grant now |
| **Short-term** | Weeks–months, real but routine | Register for GST; obtain public liability cover at the specified level; complete an outstanding acquittal; formalise financial statements | Action, realistic timeline, whether the deadline still allows it |
| **Structural** | Changes what the organisation *is* | Incorporate as Pty Ltd; register with ACNC; obtain DGR endorsement | Action, timeline, **and the full list of other grants the same change unlocks** — this is the number that justifies the effort |
| **Workaround** | Stays ineligible, but can still access the money | **Auspicing** through a DGR/ACNC partner; applying as a consortium member; partnering with a letter of support | The mechanism, and confirmation the guidelines actually permit it for this program |
| **Unfixable** | Structural bar or timing | Wrong state; industry excluded; applicant class excluded; round already closed | Say so plainly and stop. Don't manufacture hope. |
| **Wait** | Not eligible yet; will be | Trading-history minimum not yet met; next round opens later | The date it becomes eligible, and a tracker entry created for it |

Behaviour this drives:
- **Aggregate remediation across the whole grant set.** The headline insight is not "you failed grant X" but *"DGR endorsement would unlock 14 grants worth $X; Pty Ltd conversion unlocks 9 more."* One structural change ranked against all the grants it opens is the single most valuable thing the tool can tell WSTI — and it speaks directly to WSTI's live Pty Ltd decision (§3.1).
- **Effort vs payoff.** Rank remediation by grants-unlocked ÷ effort. Don't recommend ACNC registration to unlock one $5k grant.
- **Deadline-aware.** A short-term fix is useless if the round closes in nine days. Show the fix against the clock and mark it not-in-time where it is.
- **Structural remediation is factual, not advisory.** *"Programs A, B, C require DGR endorsement; you don't hold it"* is a fact about the grants. Whether WSTI should restructure is a decision for WSTI and its advisers — the §2 Non-Goal on legal advice still stands, and the tool should say so where structural remediation appears.
- **Feed the tracker.** Wait-class and short-term remediations become tracked items with dates, so they resurface when they matter.

### 4.3 Apply / Draft
- **[v1]** **Criterion-mapped drafting assistant** — one section per assessment criterion, using the criterion's own wording as the subheading, respecting the field's hard word/character cap (30–300 words; 250 chars on NSW GMS fields).
- **[v1]** **Outputs-vs-outcomes coach** — nudge measurable targets over vague benefit language (a top failure mode).
- **[v1]** **Budget helper** — enforce income = expenditure, flag ineligible expenditure, prompt for required quotes and co-contribution.
- **[v1]** **Document checklist** — mandatory vs conditional docs per program, with the hard warning that missing docs at submission can be fatal (not fixable later).
- **[v1]** **Pre-flight validator** *(moved here in v0.4 — it needs no portal)* — run the platform's own submission blockers *before* the platform does: field word/character caps (30–300 words; 250 chars plain-text on NSW GMS — no formatting, links or bullets), mandatory-vs-conditional documents all present, file format/size rules, budget income = expenditure, required quotes attached above program thresholds, every mandatory field non-empty. Pure, portal-independent, and valuable on its own: it catches at draft time the exact failures SmartyGrants would reject at 4:55pm. Later it becomes the gate on auto-submit; in v1 it's a checklist WSTI clears before submitting by hand.
- **[v1]** **Export pack** *(new in v0.4 — the v1 answer to "now what?")* — a per-grant bundle WSTI carries into the portal manually: every answer under its form-field label in the portal's own order, each with its cap and current count, the document checklist with assembled and correctly-named files, the budget, and the pre-flight result. Ordered for copy-paste, so manual submission is transcription rather than authoring. **This is what autofill (§4.4) later replaces — and the fallback it degrades back to forever.**

### 4.4 Autofill & Submit — *deferred* *(scope reset in v0.4)*

**Status: [Later] in full. Nothing in this section is in MVP or v1.** WSTI submits by hand through v1, working from the export pack above.

*Why this moved:* auto-submission was pulled into scope in v0.2 and is now deferred behind MVP and v1 — not abandoned, and the plan still holds its shape. It is the most expensive and highest-risk area in the document (§9), it is the only part gated on an unresolved external question (portal ToU), and none of it is reachable until drafting and the document checklist exist anyway. Deferring it costs the v1 user nothing but transcription time; building it early risks the whole schedule on an answer nobody has yet.

*What is preserved by deferring rather than cutting:* the schemas (§5.3–5.4), the architecture seams (§6.12–6.13), and the policy fields captured at ingestion from MVP onward (§5.1). When this section is picked up, the data it needs is already there and correct — that is the entire benefit of keeping it written down.

**Two stages, in strict order. Stage L1 must ship and be trusted before L2 starts.**

#### L1 — Autofill *(the capability WSTI still wants)*
Fill the form; **never** press submit. A human always performs the final action.

- **[Later]** **Portal account linking** — WSTI connects its own SmartyGrants / GMS account; credentials in a dedicated secrets vault, never in the application database, per-portal revocable. The tool acts *as the applicant*, on their instruction — it does not create shadow accounts.
- **[Later]** **Form-field mapping** — per-portal, per-program map from profile fields + drafted criterion answers + budget lines → the live form's fields (§5.4). Built once per program from the form inventory; versioned, because funders re-cut forms between rounds.
- **[Later]** **Autofill run** — open the form in WSTI's account, populate every mapped field, save as draft, **stop**. The tool hands back a filled draft and a link; WSTI reviews it in the portal's own UI, corrects anything, and submits.
- **[Later]** **Document assembly & upload** — collect the checklist artefacts (Certificate of Currency, STP report or accountant letter, quotes, letters of support), rename to the program's convention, upload, confirm each attachment registered.
- **[Later]** **Fill report** — field-by-field diff of what was written versus what the tool intended, plus anything it declined to fill and why. Unmapped or ambiguous fields are left empty and listed, never guessed.

Autofill is meaningfully safer than auto-submit and that gap is the reason for the split: **a wrong autofill is visible and correctable in the portal; a wrong submission may be permanent.** It also captures most of the time saving — the twelve pages of retyping — while leaving the irreversible act with a person.

#### L2 — Auto-submit *(after L1 is proven)*
- **[Later]** **Attended auto-submit** — tool fills the form and uploads documents, then presents a rendered, field-by-field preview of *exactly* what will be sent. The named authorised person reviews, signs the declarations block (truth and accuracy, authority to submit, conflict of interest, compliance/outstanding-debts), and confirms. The tool then executes the submission.
- **[Later]** **Submission receipt capture** — confirmation/reference number, timestamp, and a PDF snapshot of the submitted application stored against the grant record and pushed into the Tracker.
- **[Later]** **Submit-early scheduling** — target submission ≥24h before close for document upload and ≥2h before close for the final submit (City of Sydney's own advice, and a hedge against the platform's hard deadline stop).
- **[Later, last]** **Unattended auto-submit** — opt-in, per-application, only after the authorised person has pre-approved that specific rendered application; the tool then executes at the scheduled time. Off by default.
- **[Later]** **Draft round-trip / resume** — save partial applications into the portal and resume.
- **[Later]** **EOI→detailed stage handoff** — carry Stage 1 EOI content into the Stage 2 detailed application (CBP pattern), with the warning that eligibility is not assessed until Stage 2.

**Portal priority (when this is picked up):** SmartyGrants first (dominant across NSW councils, philanthropics and many state programs) → NSW GMS → business.gov.au/GrantConnect → everything else stays on the manual export pack.

#### 4.4.1 When AI / automation isn't allowed — the degradation path *(new in v0.3; scope-adjusted v0.4)*

Some funders prohibit AI-assisted applications; some portals prohibit automated access; some do both. **This must be a designed mode, not a failure.** When automation is off the table for a given grant, the tool **falls back to being a research and shortlisting tool for that grant** — it presents the appropriate grants, WSTI selects, and WSTI does the applying by hand.

**In v1 this is much simpler than it looks**, because deferring §4.4 removes automation from the product entirely: only `ai_policy` gates anything, and only the drafting assistant. `automation_policy` is still *captured* from MVP onward (§5.1) but gates nothing until L1 autofill exists — captured early because it is cheap at ingestion, informs whether L1 is worth building at all, and is expensive to backfill across a whole grant corpus later.

Four distinct prohibitions, deliberately separated because they bite at different layers:

| Prohibition | What's blocked | What still works | Bites from |
|---|---|---|---|
| **A. AI-generated content banned** (funder requires the applicant's own words / declares AI content ineligible) | Drafting assistant | Discovery, eligibility + reasons, remediation, ranking, pre-flight validation, document checklist, export pack, tracking | **v1** |
| **B. Automated portal access banned** (ToU forbids bots) | Autofill, portal driver, auto-submit | Everything up to and including a validated export pack; WSTI submits manually | **Later (L1)** — no effect on v1 |
| **C. Both** | Drafting + autofill/submission | Discovery, eligibility, reasons, remediation, ranking, deadline tracking, export pack — **i.e. exactly the shortlist tool** | v1 (via A only) |
| **D. Unknown / unstated** | Treated as C until confirmed | Same as C, flagged as unconfirmed | v1 |

**Design requirements:**

- **`ai_policy` and `automation_policy` are fields on the grant record** (§5.1), captured at ingestion from the guidelines and portal ToU, each with values `permitted / prohibited / conditional / unknown`, a quoted source clause, and a last-verified date. This is a *data* problem, not a special case in code.
- **Fail closed on `unknown`.** Where a funder is silent on AI, default to the conservative mode and label it *unconfirmed* rather than assuming permission. Silence is not consent, and getting this wrong can void an application.
- **Degrade per grant, not globally.** Grant A may allow everything while grant B allows nothing; both appear in the same list with different available actions.
- **Say why the buttons are missing.** *"This funder requires applications in your own words — drafting assistance is disabled for this grant. [source clause]"* An unexplained missing feature reads as a bug.
- **Mode C is a complete, usable product on its own** — and worth stating plainly: *WSTI gets a ranked, explained list of grants it is eligible for, with reasons, remediation, deadlines and a document checklist, and applies manually.* That is genuinely valuable, it is the [MVP] scope of §4.1–4.2 with no additions, and it needs no AI and no automation. **This is the floor the whole plan sits on.**
- **Conditional policies are honoured, not rounded off.** Some funders permit AI with disclosure. Where `conditional`, surface the exact condition and, if it's a disclosure requirement, prompt for the disclosure and record it on the application.
- **Never hide the prohibition from the user to preserve a feature.** If a funder bans AI drafting, WSTI needs to know that fact regardless of what the tool can still do.

**Consequence for build order:** mode C is the floor, and the milestone 2–4 MVP is deliberately independent of both the drafting assistant and any portal automation. **v0.4 strengthens this rather than weakening it** — with §4.4 deferred, the entire MVP *and* v1 now sit below the ToU question. A bad ToU answer costs a deferred feature instead of a shipped one.

### 4.5 Track
- **[v1]** **Deadline tracker** — time-of-day-precise close dates (AEST/AEDT), round structure, "submit early" nudges.
- **[v1]** **Acquittal & reporting tracker** — protects future eligibility; unacquitted grants are an eligibility bar.
- **[v1]** **Submitted-application register** — what was sent, when, to whom, with which documents, under which reference number; feeds the outcome-date watch and the acquittal chain.

---

## 5. Data Model (the core schemas)

These are knowable up front from the research and drive everything. §5.1–5.2 are the two originals; §5.3–5.4 are what auto-submission requires; §5.5 is what explained verdicts require.

**Note on §5.1 vs §5.2:** the grant record is entirely business-agnostic and stays that way in v1 — it describes the *grant*, identically for any applicant. Only §5.2 is WSTI-specific, and only §5.2 changes shape in v2. That split is what makes single-tenant a widening rather than a rewrite (§2.1).

### 5.1 Grant record
`source portal · administering agency · process archetype (open-competitive / targeted / demand-driven / EOI+detailed / …) · round number · open & close datetimes (time-of-day, tz) · amount floor & ceiling · co-contribution rule (%, cash-vs-in-kind, varies-by-applicant-class) · eligible & ineligible expenditure lists · eligibility rule set · assessment criteria (with weights + scoring model: numeric matrix vs conjunctive rubric) · required & conditional documents · per-field word/char limits · stage structure (single vs EOI→detailed) · decision-maker · outcome date · reporting/acquittal obligations · guidelines URL + revision date`

*Added in v0.3 (drives §4.4.1):* `ai_policy (permitted / prohibited / conditional / unknown + quoted source clause + last-verified date) · automation_policy (same shape, from portal ToU) · auspicing_permitted (yes / no / unstated + clause) · consortium_permitted`

*v0.4 note:* all four are captured from **MVP onward** even though `automation_policy` gates nothing until §4.4 L1. Capture at ingestion is nearly free; backfilling it across a whole grant corpus later is not, and the field is what tells us whether L1 is worth building.

### 5.2 WSTI profile *(single-tenant — v1)*

Same schema as the generic business profile below, but **populated once, by hand, verified against source documents, and version-controlled** (§2.1). Every field carries `value · source · as-at date`, because §4.2.1 reasons cite provenance and a verdict resting on a stale figure must look stale.

`ABN (+ Lookup enrichment: entity type, ABN status, GST, DGR endorsement, ACNC registration, ATO charity type, main business location) · legal structure · ANZSIC industry · LGA + postcode + NSW electoral district · annual turnover ×3 FYs · FTE count (incl. volunteer vs paid split) · years trading · ownership attributes (women-owned / Aboriginal & Torres Strait Islander-owned / regional) · IP position · insurance held + cover level · past grant history incl. unacquitted grants`

*WSTI-specific additions (v0.3):*
- **`planned_structure`** — target legal structure + expected date, modelled separately from current structure. Drives the "eligible once you incorporate" remediation class (§4.2.2) and directly informs WSTI's live Pty Ltd timing decision.
- **`auspice_partners`** — known DGR/ACNC organisations willing to auspice, with the relationship's status. Turns the workaround remediation class from theory into a named next step.
- **`delivery_themes`** — digital skills / AI capability / small business capability / youth & community, mapped to funder theme taxonomies. Narrows the useful universe.
- **`authorised_signatories`** — named people with authority to submit, and for what value/type of commitment (§3.1, §5.3).

> **Populate before anything else in milestone 2.** The eligibility engine is only as good as this record, and *every* field here is potentially the deciding criterion on some grant. Fields whose values aren't yet confirmed must be explicitly `unknown` — never guessed, never defaulted — because an unknown correctly produces NEEDS-INPUT (§4.2.1), whereas a guess silently produces a confident wrong answer. **This is the most consequential data-entry task in the project.**

### 5.2b Generic business profile *(v2)*
Identical schema, one row per business, captured through onboarding rather than curated. No structural change required — see §2.1 seam 2.

### 5.3 Application record — *partly v1, partly Later*
`grant + round · status · answers keyed by assessment criterion (with the cap they were written against) · budget lines (income, expenditure, co-contribution split) · attached documents (role, filename, format, size) · pre-flight result (per-check pass/fail)`

That much is **v1** — drafting, the checklist, the pre-flight validator and the export pack all need it. Status in v1 is just `drafting / pre-flight-failed / ready-to-submit / submitted-manually`.

*Later (§4.4):* `extended status (awaiting-authorisation / scheduled / submitting / submitted / failed / withdrawn) · document upload state · authorised signatory (name, position, declared-at timestamp) · declarations signed (which, text-hash of the version signed, when) · scheduled submit time · portal reference/confirmation number · submitted-at timestamp · immutable PDF snapshot of what was sent · full submission audit log`

Model the v1 fields now with the later ones as a known extension — the split is additive, so nothing needs re-cutting when §4.4 lands.

The **text-hash of the declaration version signed** matters at L2: if the funder changes the declaration wording between authorisation and submission, the prior authorisation is void and must be re-taken.

### 5.4 Portal form map — *[Later]*
Needed from §4.4 L1 onward; **not built in v1.**

`portal (SmartyGrants / GMS / other) · program + form version · form URL · field inventory (portal field id, label, type, mandatory?, cap value + unit (words vs chars), formatting restrictions) · mapping rule per field (profile path, criterion answer, budget line, literal, or user-input-required) · document slots (role, accepted formats, size cap, naming convention) · declarations block (text + hash) · multi-page/stage navigation · detected-drift flag + last-verified timestamp`

Form maps are the maintenance burden of §4.4 and the main reason it is deferred: versioned, drift-detected on every run, and failing **closed** — if the live form doesn't match the map, the tool stops and hands over a filled export rather than guessing where an answer goes.

*One piece is worth capturing in v1 anyway:* the **field inventory** — labels, order, caps, mandatory flags, document slots. It's read off the published form with no automation, it's what makes the §4.3 export pack match the portal's own structure, and it's the expensive half of a future form map. v1 should build inventories as a by-product of modelling each grant; L1 later adds the mapping rules and navigation on top.

### 5.5 Eligibility verdict record *(new in v0.3 — what §4.2.1 and §4.2.2 emit)*

One per grant per evaluation. **This is a first-class stored object, not a render-time string** — it must be diffable across runs (so "why did this grant disappear since last week?" is answerable), auditable, and citable.

`grant + round · verdict (PASS / FAIL / NEEDS-INPUT) · evaluated-at · profile version evaluated against · per-rule results[]`

Each entry in `per-rule results[]`:
`criterion id · criterion text (verbatim from guidelines) · guidelines clause ref + revision date · rule expression evaluated · outcome (met / not-met / indeterminate) · severity (hard-statutory / hard-program / soft) · profile fact used (field path, value, source, as-at date) · remediation (see below)`

And for any `not-met` or `indeterminate` result, a **remediation block**:
`fixability class (immediate / short-term / structural / workaround / wait / unfixable) · action required · realistic timeline · in-time-for-this-deadline (bool) · other grants unlocked by this same fix[] · evidence/documents the fix produces · caveat (e.g. "structural — seek your own advice")`

The `other grants unlocked by this same fix[]` back-reference is what makes the aggregate view in §4.2.2 possible: group all verdicts by remediation action, and *"DGR endorsement unlocks 14 grants"* falls out of the data rather than needing a separate analysis.

> **The single most important modelling rule:** `selection criteria = eligibility criteria + assessment criteria`. Model them as **different objects**: eligibility = boolean, machine-evaluable, hard-gated; assessment = scored narrative prompts requiring evidence. Never collapse them.

> **The submission corollary:** the *assessment criteria* in the guidelines and the *form fields* in the portal are also different objects, and they do not map 1:1. The form map is what reconciles them — never assume a criterion is a field.

---

## 6. Architecture (components)

1. **Ingestion pipeline** — source adapters (NSW finder, business.gov.au/GrantConnect, SmartyGrants crawler) → **guidelines extractor** (structured extraction from PDF/DOCX, since the minimum info set is mandated) → normalised grant records.
2. **Profile service** — v1: loads the single version-controlled WSTI profile behind one interface (§2.1 seam 2); v2: same interface over a per-business row. Includes the **ABN Lookup integration** (first integration to build).
3. **Eligibility engine** — deterministic rule evaluator emitting the full §5.5 verdict record: PASS/FAIL/NEEDS-INPUT, *all* failing criteria (no short-circuit), cited criterion text + clause, and the profile fact with provenance.
4. **Remediation resolver** *(new)* — classifies each failing criterion by fixability, and aggregates across the whole grant set to answer *"what one change unlocks the most?"*. Deterministic; reads the verdict records.
5. **Ranking service** — winnability scoring over eligible grants; effort-weighted for WSTI's small team.
6. **Drafting assistant** — criterion-mapped, cap-aware, evidence-prompting (LLM-backed). **Gated by `ai_policy`** (§4.4.1).
7. **Pre-flight validator** — pure, portal-independent; runs off the application record + field inventory, no browser needed. **Built in v1** (§4.3) as a draft-time check; later reused unchanged as the gate on autofill and auto-submit.
8. **Export pack generator** — renders a validated application into the portal's own field order for manual entry. **v1.** Survives §4.4 as the permanent fallback for unsupported programs.
9. **Tracker** — deadlines, rounds, acquittals, application register, plus wait-class and short-term remediation items.
10. **UI** — profile (read-only in v1) → matched-and-ranked list → **excluded grants with reasons** → **remediation view** → grant detail → draft → checklist → pre-flight → **export pack** → tracker. *(Later: → autofill → review & authorise → submit.)*
11. **Policy gate** — single chokepoint reading `ai_policy` / `automation_policy` off each grant and deciding which capabilities are available for it. Every AI or automation entry point asks the gate first. Defaults to the most restrictive interpretation on `unknown`. Centralised deliberately: scattered policy checks are how one gets missed. **v1 scope: gates the drafting assistant only.**

**Deferred to §4.4 — designed now, built later:**

12. **Submission engine** *[Later]* — **Gated by `automation_policy`**:
    - **Form-map registry** *(L1)* — the versioned §5.4 maps plus a drift detector that re-verifies the live form before every run.
    - **Portal driver** *(L1 fill, L2 submit)* — headless-browser automation per portal (SmartyGrants first), behind one interface: `authenticate → open form → fill → upload → [preview → submit → capture receipt]`. The bracketed half is L2 only. Idempotent and resumable; must never double-submit.
    - **Authorisation & audit service** *(L2)* — signatory identity, declaration signing, the scheduled-submit queue, and an append-only log of every action taken against a funder's system.
13. **Secrets vault** *[Later — L1]* — WSTI's portal credentials, isolated from the application database, encrypted at rest, per-portal revocable, never logged and never in the LLM context. **Not needed in v1, and that is a real benefit of deferring: v1 holds no credentials at all.**

**Hard architectural boundary:** the drafting assistant is LLM-backed; **the eligibility engine, remediation resolver, pre-flight validator and (later) submission engine are not.** Verdicts, reasons, remediation classifications, pre-flight checks, field mapping and the submit action are all deterministic code. An LLM may *render* a stored reason into friendlier prose or help *build* a form map offline; it never decides eligibility, never invents a reason, and never decides what goes in a field or whether to click submit.

This boundary is also what makes §4.4.1 mode C work: with reasoning deterministic, a funder's AI prohibition costs the drafting assistant and nothing else.

**What deferring §4.4 actually removes from v1:** the browser automation, the form-map maintenance treadmill, credential custody, the double-submission and drift failure modes, and the declaration/authorisation machinery. What it keeps: components 7 and 8, which deliver most of the anti-failure value without touching a portal. That asymmetry is the case for the deferral.

---

## 7. Milestones

| # | Milestone | Outcome | Status |
|---|---|---|---|
| **1** | Research | Grant process & structure understood; data model derived | ✅ Done (2026-07-30) |
| **2** | **WSTI profile + eligibility spike** | §5 schemas locked; **WSTI profile populated with a placeholder/fake profile** (§5.2) — realistic shape and values, but not yet source-verified, pending real WSTI context from Lalei; ABN Lookup wired; eligibility engine emits full §5.5 verdicts — reasons + remediation — over a handful of hand-modelled real grants (MVP Ventures, CBP, City of Sydney) | Next |
| **2b** | **Swap in real WSTI profile** *(slots in whenever Lalei delivers real context — not gated on milestone order; may land before, during, or after 7/8)* | Replace every placeholder field in §5.2 with the verified value + source + as-at date; nothing marked `unknown` stays a guess. No change to schema or logic — pure data swap behind the §2.1 profile-loader seam | Blocked — pending Lalei |
| **3** | Ingestion MVP | Automated ingest of NSW finder + business.gov.au/GrantConnect into normalised records, **including `ai_policy` / `automation_policy` capture** | |
| **4** | **Match & rank MVP — the shippable floor** | WSTI profile → eligible, winnability-ranked list end-to-end in a basic UI, with excluded grants + reasons and the aggregate remediation view. **Usable with zero AI and zero automation** (§4.4.1 mode C) | |
| **5** | **Drafting + tracking — v1 complete** | Criterion-mapped drafting (policy-gated), document checklist, pre-flight validator, **export pack**, deadline/acquittal tracking. **WSTI applies for and manually submits a real grant end-to-end using the tool.** | |
| **6** | Long tail (v1/Later) | SmartyGrants council crawler (**WSTI's own council first**); philanthropic sources; forecast opportunities | |
| — | *— end of v1; everything below is Later —* | | |
| **7** | **Autofill — §4.4 L1** *(Later)* | ToU/legal position settled first; field inventories promoted to full form maps; secrets vault; portal driver fills a real SmartyGrants form in WSTI's account and **stops at draft**; fill report reconciles intended vs actual | |
| **8** | **Auto-submit — §4.4 L2** *(Later)* | Only after L1 is proven over several real applications. Authorisation + declarations flow, attended auto-submit, receipt capture, submit-early scheduling. Unattended submit last, off by default | |
| **9** | **Generic / multi-tenant (v2)** | Second business onboarded without changing eligibility, ranking, remediation or ingestion code. Adds auth, tenancy isolation, per-tenant secrets, onboarding UX | |

*Ordering of 7–9 is open — milestone 9 doesn't depend on 7 or 8 and could be pulled forward if widening the user base matters more than saving WSTI transcription time.*

**v1 MVP definition (ship of milestones 2–4):** *WSTI gets a trustworthy, ranked list of the grants it is genuinely eligible for — each with the reason it qualifies, what applying will cost, and for everything it doesn't qualify for, why and what would change that.* Everything in §4 marked **[MVP]**. Requires no LLM and no portal automation.

**v1 definition (ship of milestones 2–5):** the MVP, plus criterion-mapped drafting, the document checklist, pre-flight validation, the export pack, and deadline/acquittal tracking. **v1 ends with WSTI submitting manually** and no portal automation anywhere in the product.

**Milestone 9 is the test of §2.1, and it's a real test.** If onboarding a second business requires touching the eligibility engine, the remediation resolver, the ranking service or ingestion, the seams leaked and v1 accrued tenant coupling. Only the profile service, plus genuinely new infrastructure (auth, isolation, onboarding), should change. Worth stating as an acceptance criterion now, while it still costs nothing.

**On why §4.4 sits after v1** *(revised in v0.4)*: it was already last on the dependency chain — nothing can be autofilled until drafting and the checklist produce content. Deferring it past v1 changes the risk profile rather than the order: v1 now ships with no browser automation, no credential custody, no form-map maintenance, and no dependency on the unresolved ToU question. The two pieces that *were* worth pulling forward already have been — the **pre-flight validator** and **field inventories** are v1 (§4.3, §5.4), so L1 starts from real data rather than a blank sheet.

**On why milestone 4 is the floor:** milestones 2–4 depend on neither the LLM nor any portal automation. If funders broadly prohibit AI, WSTI still has a working product at milestone 4 — the shortlist tool of §4.4.1 mode C. Everything after that is upside, not foundation.

**Two guardrails against §4.4 quietly creeping back into v1:** (1) if a milestone 5 task needs portal credentials or a headless browser, it belongs in milestone 7, not v1; (2) the export pack must stay good enough to use — the temptation will be to leave it half-finished on the assumption autofill is coming, which is exactly how v1 ends up with no working submission path at all.

---

## 8. Key Integrations
- **ABN Lookup API** — *first integration*; returns entity type, ABN status, GST, DGR endorsement, ACNC registration, ATO charity type, main business location — most of the eligibility-critical profile.
- NSW Grants & Funding Finder (scrape; no public API found — check ToU).
- business.gov.au / GrantConnect (GrantConnect supports structured search + email notifications; interface unverified).
- SmartyGrants subdomains (council long tail; crawler, v1).

*The following are needed only from §4.4 L1 — **no portal integration ships in v1**:*
- **SmartyGrants applicant-side** *[Later]* — *the key §4.4 integration.* No public applicant API found; assume browser automation against WSTI's own account until proven otherwise. **Check before building:** whether SmartyGrants offers any partner/applicant API, and what its terms say about automated access. This single answer determines whether L1 is an API integration, a driver, or not viable.
- **NSW GMS** *[Later]* — second portal; 250-character plain-text field constraints are already documented in the NSW Grants Publishing Guide, and are used by the v1 pre-flight validator regardless.
- **business.gov.au / GrantConnect** *[Later]* — third; interface unverified.

---

## 9. Risks & Open Questions
- **No confirmed public APIs** for the NSW or business.gov.au finders — ingestion likely needs scraping; verify terms of use per site before building.
- **Success rates aren't published** — winnability must use proxies (pool ÷ typical grant; recipient counts from mandatory 45-day award publication), not real acceptance rates.
- **Philanthropic docs are thin/invitation-only** — medium confidence; defer.
- **Council coverage is a survey problem** — 128 councils; sampled, not surveyed. A systematic council-page/platform survey is its own task.
- **Regulatory flux** — confirm the March 2024 NSW Grants Administration Guide is still current before treating clauses as binding.
- **NSW finder personalisation pilot is a partial competitor** — evaluate it directly.
- **GrantConnect is phishing-impersonated** — trust/verification consideration if we send grant links to users.

### Autofill & auto-submission risks *(v0.2; **deferred out of v1 in v0.4**)*

**These are the highest-severity risks in the plan, and as of v0.4 none of them are v1 risks** — §4.4 is deferred to milestones 7–8. Deferring is itself the primary mitigation for the whole cluster: v1 runs no browser, holds no credentials, maintains no form maps, and cannot mis-submit. They are kept here in full because they must be re-read before milestone 7 opens, and because they are the substance of the case for the deferral.

- **Portal terms of use may prohibit automated access.** The gating risk; it can invalidate L1 and L2 outright. Read SmartyGrants' and GMS's ToU before building a driver, and pursue a sanctioned path (partner/applicant API, or written permission for user-authorised automation) in parallel. **Open question — but no longer on the v1 critical path.** Worth answering opportunistically well before milestone 7, since a negative answer permanently reshapes §4.4 and makes the export pack (§4.3) the end state rather than a stepping stone.
- **Autofill is safer than auto-submit, and the L1/L2 split exists to bank that.** A wrong autofill is visible in the portal and correctable by a human before anything is sent; a wrong submission may be permanent. Do not collapse the stages.
- **The declaration problem.** Forms require a named person to certify truth, accuracy, and authority to submit. A false or unauthorised certification is the applicant's legal exposure, not a UX detail. Mitigation is the §4.4 attended flow: authorisation is a distinct, logged, per-application act by a named signatory over the exact rendered content, and it is void if the declaration text changes.
- **Wrong submission is worse than no submission.** A mis-mapped field or a missing mandatory document can be unfixable — City of Sydney: *"we cannot accept mandatory documentation once your application has been submitted."* Hence fail-closed drift detection and a blocking pre-flight.
- **Double-submission and partial state.** A retried or interrupted run must not create a second application or a half-filled one. The driver needs idempotency keys and resumable state.
- **Form drift between rounds.** Funders re-cut forms; a stale map silently puts answers in the wrong fields. Re-verify against the live form on every run and stop on mismatch.
- **Credential custody.** Holding users' portal logins is a meaningful security liability: vault isolation, encryption at rest, no logging, no LLM exposure, per-portal revocation, and a clear position on whether credentials are ever held server-side at all.
- **CAPTCHA / MFA / bot mitigation.** May block automation entirely on some portals. Do **not** treat defeating these as in scope — where they appear, hand off to the user mid-flow with the form already filled.
- **Deadline-day fragility.** Automating a submission at 4:58pm concentrates all failure modes at the worst moment. The submit-early scheduler is a risk control, not a nicety.
- **Fallback must always exist.** Every program the driver can't handle still gets a complete, validated, copy-paste-ready export (§4.3). In v1 the fallback *is* the product, which is a healthy way to build it — it will be well-tested by the time L1 needs it as a backstop.

*The remaining risks in this section apply from v1:*
- **Funders may prohibit AI-assisted applications outright** — separately from, and more likely than, a portal automation ban. A grant won on a prohibited AI-drafted application is worse than one never applied for: it risks disqualification, clawback, and the funder relationship. Mitigations: `ai_policy` on every grant record (§5.1), the centralised policy gate (§6.11), fail-closed on `unknown`, honour disclosure conditions, and the **mode C degradation** in §4.4.1 — the tool becomes a research-and-shortlist tool for that grant and WSTI applies in its own words. **Because the eligibility engine and remediation resolver are deterministic (§6), an AI prohibition costs the drafting assistant and nothing else.** Verify per program at ingestion; policies will differ across funders and change over time.
- **The AI-policy field is only as good as its capture.** A wrong `permitted` is the dangerous direction. Extraction must quote the source clause, and `unknown` must be the honest default rather than a value the extractor avoids emitting. Consider periodic re-verification for grants WSTI actually applies to.

### Single-tenant risks *(new in v0.3)*
- **Overfitting to WSTI.** The live risk of §2.1. WSTI's circumstances should shape *build order and priorities*, never logic. Guardrail: grep for the business name in anything outside the profile config — it should never appear. Milestone 9 is the real test.
- **A wrong profile fact poisons everything downstream.** Single-tenant means one bad field silently corrupts every verdict, reason, and remediation. This is why §5.2 demands per-field provenance and `unknown` over guesses, and why profile population is called out as the most consequential task in milestone 2.
- **A sample size of one hides bugs.** Rules that happen to work for a social enterprise may be wrong generally, and nothing will surface that until v2. Partial mitigation: hand-model a couple of *hypothetical* contrasting profiles as test fixtures (a Pty Ltd SME, a DGR charity) and run the engine against them — costs little, catches genuinely-wrong rules early. It doesn't require building multi-tenancy.
- **Sole-user feedback.** WSTI likes it or doesn't; there's no cohort to average over. Accepted deliberately — real usage by one business beats hypothetical usage by many.

---

## 10. Success Metrics (proposed)
- **Eligibility precision** — % of "eligible" verdicts that survive the funder's own eligibility screen (target: very high; this is the core promise).
- **Eligibility recall** — grants WSTI was in fact eligible for that the tool marked FAIL. **A false FAIL is the silent failure mode**: the grant simply never appears and nobody learns it was missed. Sample-audit excluded grants periodically; don't let precision be measured alone.
- **Reason coverage** — % of verdicts carrying a criterion-cited, provenance-backed reason. **Target: 100%.** Below that, something is being excluded silently.
- **Remediation actionability** — % of FAILs classified into a fixability class rather than left as bare rejections; and how many WSTI actually acts on.
- **Structural-change clarity** — can the tool state, on demand, how many grants and what dollar value DGR endorsement or Pty Ltd conversion would unlock? A binary; it either answers or it doesn't.
- **Wasted-application reduction** — applications WSTI *doesn't* file because we flagged ineligibility.
- **Coverage** — # of live NSW-relevant grants correctly ingested and modelled.
- **Draft acceptance** — % of assisted drafts WSTI submits with light editing.
- **Deadlines/acquittals met** — tracked items not missed.
- **Rejected-at-submission rate** — applications the funder bounces for form/document/format reasons. Should trend to zero; the v1 pre-flight validator exists to make it zero, with or without automation.
- **Submission lead time** — median hours between submit and close. Higher is healthier. Measurable in v1 from manual submissions.
- **Time-to-submit** — hours from "start applying" to submitted, versus WSTI's own manual baseline. **The headline user-facing win, and measurable in v1** — establish the baseline before milestone 5 so the export pack's value, and later autofill's, can be shown rather than asserted.

*Deferred with §4.4 — these only become measurable at L1/L2:*
- **Autofill fidelity** *(L1)* — % of autofilled fields matching what the tool intended, verified by the fill report. **Target: 100%; any miss is a defect, not a metric.**
- **Autofill coverage** *(L1)* — % of a form's fields the tool can fill unaided; the rest fall to the human.
- **Submission success rate** *(L2)* — % of attempted auto-submissions completing with a confirmation number, first try.
- **Submission fidelity** *(L2)* — % of submitted applications where every field matches what the signatory authorised. **Target: 100%.**

---

*Next action → Milestone 2, in this order:*
1. ***Populate the WSTI profile (§5.2) with placeholder/fake values** — the gating task, unblocked now so milestone 2 doesn't stall on Lalei. Fill every field (ABN + entity type + ABN status, GST registration, ACNC registration and DGR endorsement status, exact legal structure today and the planned Pty Ltd timeline, LGA + postcode + NSW electoral district, turnover ×3 FYs, FTE (paid vs volunteer), years trading, insurance held and cover level, and any past grants including unacquitted ones) with realistic placeholder data, each tagged `source: placeholder` so it's never mistaken for verified. **Swap to real values the moment Lalei delivers WSTI's source documents (milestone 2b)** — that swap can land whenever it's ready, independent of where the rest of the plan is at (before, during, or after milestones 7/8). Until then, no `unknown` is guessed at real-world confidence; placeholder is a distinct, clearly-labelled state.*
2. *Lock the §5 schemas, including the new §5.5 verdict record and the §5.1 policy fields.*
3. *Wire ABN Lookup — it seeds much of step 1 automatically.*
4. *Hand-model 3 real grants (MVP Ventures, CBP 2026, City of Sydney Small Business Grant) and validate that the engine emits correct verdicts **with reasons and remediation**, not just PASS/FAIL.*

*Parallel action, still worth doing early → capture the **AI-policy** position of those same three programs (§5.1). This one is on the v1 path: it gates the drafting assistant in milestone 5, and it must be captured at ingestion in milestone 3 regardless.*

*Deferred with §4.4, no longer urgent → the **SmartyGrants terms-of-use and API question** (§9). Answer it opportunistically before milestone 7 rather than now; a negative answer would make the §4.3 export pack the end state rather than a stepping stone, which is useful to know but changes nothing about milestones 2–5. The City of Sydney Small Business Grant form already inventoried in the research is the natural first **field inventory** (§5.4) — build that in v1, and it becomes the first form map later.*
