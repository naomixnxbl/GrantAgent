// Community Building Partnership 2026 — REAL grant, hand-modeled from the
// published NSW Government program page (Milestone 2, PROJECT-PLAN.md Next
// Action #4).
//
// Source: https://www.nsw.gov.au/grants-and-funding/community-building-partnership/community-building-partnership-2026
// Retrieved: 2026-08-05.
//
// NOTE: this round's close date (8 May 2026) is already in the past relative
// to this fixture's "as_at" date (2026-08-05) — same situation as the MVP
// Ventures fixture. Kept for the same reason: it's a real deadline sourced
// from the guidelines, useful for exercising in-time-for-deadline logic, and
// a live ingestion pipeline would filter closed rounds before this reaches a
// user.
//
// NOTE: this is a not-for-profit / council infrastructure grant, not really
// aimed at a digital-skills social enterprise's core activity — included
// anyway because it's one of the three grants the plan names to hand-model,
// and because Skyline's entity type (Incorporated Association NSW) happens
// to be squarely eligible, which makes it a useful PASS-leaning test case
// distinct from the other two.

/** @type {import("../../src/grants/schema.js").GrantRecord} */
export const cbp2026 = {
  sourcePortal: "nsw.gov.au",
  administeringAgency: "NSW Department of Regional NSW / Office of Local Government",
  processArchetype: "eoi-detailed",
  roundNumber: "2026",
  dates: {
    open: null, // not extracted from the source page
    close: "2026-05-08T17:00:00+10:00",
    tz: "Australia/Sydney",
  },
  amount: { floor: 10000, ceiling: 100000 },
  coContribution: {
    percent: null, // matched-cash requirement is stated for LOCAL COUNCIL applicants specifically; not confirmed whether it applies to incorporated associations like Skyline
    cashOrInKind: "cash",
    variesByClass: true,
  },
  eligibleExpenditure: ["capital works", "freestanding equipment", "vehicles requiring registration"],
  ineligibleExpenditure: [],
  eligibilityRuleSet: [
    {
      criterionId: "entity-type",
      criterionText:
        "Eligible applicants include NSW associations or non-distributing co-operatives, Local Aboriginal Land Councils or Indigenous corporations, NSW local councils, not-for-profit entities incorporated under an Act of Parliament, ACNC-registered trusts, and public companies limited by guarantee.",
      guidelinesClauseRef: "CBP 2026 program page — Eligible organisations",
      severity: "hard-statutory",
      profileField: "abn.entity_type",
      operator: "equals",
      expectedValue: "Incorporated Association (NSW)",
    },
    {
      criterionId: "public-liability-5m",
      criterionText:
        "Applicants must hold a valid and current Certificate of Currency for Public Liability Insurance with a minimum cover of $5 million.",
      guidelinesClauseRef: "CBP 2026 program page — Eligibility",
      severity: "hard-program",
      profileField: "insurance.public_liability_held",
      operator: "truthy",
      remediation: {
        fixabilityClass: "short-term",
        action:
          "Obtain public liability insurance with at least $5 million cover and get the Certificate of Currency issued.",
        timelineDays: 14,
        evidenceProduced: ["Certificate of Currency ($5M public liability)"],
        caveat: null,
      },
    },
    {
      criterionId: "location-nsw",
      criterionText: "Projects must be delivered in NSW within the electoral district applied for.",
      guidelinesClauseRef: "CBP 2026 program page — Eligibility",
      severity: "hard-statutory",
      profileField: "location.nsw_electoral_district",
      operator: "equals",
      expectedValue: "Parramatta",
    },
  ],
  assessmentCriteria: [
    {
      id: "wellbeing",
      text: "Strengthening community wellbeing through local infrastructure",
      weight: null,
      cap: { min: null, max: null, unit: "words" },
    },
    {
      id: "value-for-money",
      text: "Delivering value for money",
      weight: null,
      cap: { min: null, max: null, unit: "words" },
    },
    {
      id: "capacity",
      text: "Organisational capacity to complete on time and within budget",
      weight: null,
      cap: { min: null, max: null, unit: "words" },
    },
  ],
  requiredDocuments: [
    { role: "Public Liability Insurance certificate", mandatory: true, acceptedFormats: ["pdf"] },
    { role: "Development Approval evidence", mandatory: false, acceptedFormats: ["pdf"] },
    { role: "Property/landowner consent", mandatory: false, acceptedFormats: ["pdf"] },
    { role: "Quotes (mandatory above $30,001)", mandatory: false, acceptedFormats: ["pdf"] },
  ],
  aiPolicy: "unknown",
  aiPolicySourceClause: "Not verified in this research pass — check full guidelines PDF.",
  automationPolicy: "unknown",
  guidelinesUrl:
    "https://www.nsw.gov.au/grants-and-funding/community-building-partnership/community-building-partnership-2026",
  guidelinesRevisionDate: "unknown — page retrieved 2026-08-05, no revision date shown",
};
