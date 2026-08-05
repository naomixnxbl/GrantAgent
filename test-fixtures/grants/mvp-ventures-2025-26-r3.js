// MVP Ventures 2025-26, Round 3 — REAL grant, hand-modeled from the published
// NSW Government program page (Milestone 2, PROJECT-PLAN.md Next Action #4).
//
// Source: https://www.nsw.gov.au/grants-and-funding/mvp-ventures-2025-2026-round-3
// Retrieved: 2026-08-05.
//
// NOTE: this round's close date (10 Apr 2026) is already in the past relative
// to this fixture's "as_at" date (2026-08-05) — Round 3 had already closed by
// the time this was modeled. Left as-is deliberately: it's a real, useful test
// of the "would this fix have landed in time" branch of the remediation logic
// (§4.2.2 in-time-for-this-deadline), and a live ingestion pipeline (§4.1)
// would filter out closed rounds before this ever reaches a user. WSTI would
// need to check nsw.gov.au for the next open round.

/** @type {import("../../src/grants/schema.js").GrantRecord} */
export const mvpVentures202526R3 = {
  sourcePortal: "nsw.gov.au",
  administeringAgency: "Investment NSW",
  processArchetype: "open-competitive",
  roundNumber: "2025-26 Round 3",
  dates: {
    open: null, // not extracted from the source page
    close: "2026-04-10T17:00:00+11:00",
    tz: "Australia/Sydney",
  },
  amount: { floor: 20000, ceiling: 75000 },
  coContribution: {
    percent: null, // not stated on the page fetched; program historically requires co-contribution — verify against full guidelines PDF before relying on this
    cashOrInKind: "unknown",
    variesByClass: true, // 2024-25 vintage of this program varied co-contribution by stream (e.g. women-owned/regional/ATSI concession) — unconfirmed for this round
  },
  eligibleExpenditure: [],
  ineligibleExpenditure: [],
  eligibilityRuleSet: [
    {
      criterionId: "entity-type",
      criterionText:
        "Applicants must be a company incorporated in Australia under the Corporations Act 2001 (Cth) or an Aboriginal and/or Torres Strait Islander Corporation registered under the Corporations (Aboriginal and/or Torres Strait Islander) Act 2006 (Cth).",
      guidelinesClauseRef: "MVP Ventures 2025-26 R3 program page — Eligibility",
      severity: "hard-statutory",
      profileField: "legal_structure.current",
      operator: "in",
      expectedValue: [
        "Pty Ltd",
        "Company (Corporations Act 2001)",
        "Aboriginal and/or Torres Strait Islander Corporation",
      ],
      remediation: {
        fixabilityClass: "structural",
        action:
          'Incorporate as a company under the Corporations Act 2001 (Cth) — WSTI\'s profile already records a planned conversion to Pty Ltd (legal_structure.planned_structure, expected Q4 2026).',
        timelineDays: 120,
        evidenceProduced: ["ASIC certificate of registration"],
        caveat:
          "Structural — this changes what the organisation is; confirm timing and implications with WSTI's own advisers, not this tool.",
      },
    },
    {
      criterionId: "turnover-cap",
      criterionText:
        "Aggregated turnover of $400,000 or less in each of the three financial years prior to application.",
      guidelinesClauseRef: "MVP Ventures 2025-26 R3 program page — Eligibility",
      severity: "hard-program",
      profileField: "financials.annual_turnover.FY25",
      operator: "lte",
      expectedValue: 400000,
    },
    {
      criterionId: "fte-cap",
      criterionText: "10 or fewer Full Time Equivalent (FTE) employees, including founders.",
      guidelinesClauseRef: "MVP Ventures 2025-26 R3 program page — Eligibility",
      severity: "hard-program",
      profileField: "financials.fte_count.paid_fte",
      operator: "lte",
      expectedValue: 10,
    },
    {
      criterionId: "ip-rights",
      criterionText: "Applicants must hold intellectual property (IP) or rights to commercialise.",
      guidelinesClauseRef: "MVP Ventures 2025-26 R3 program page — Eligibility",
      severity: "hard-program",
      profileField: "ip_position",
      operator: "not-equals",
      expectedValue: "None held",
      remediation: {
        fixabilityClass: "unfixable",
        action: null,
        timelineDays: null,
        caveat:
          "IP position is a fact about what WSTI has built, not an admin task — not something to 'fix' for the sake of a grant.",
      },
    },
    {
      criterionId: "hq-nsw",
      criterionText: "Applicants must be headquartered in NSW.",
      guidelinesClauseRef: "MVP Ventures 2025-26 R3 program page — Eligibility",
      severity: "hard-statutory",
      profileField: "abn.main_business_location",
      operator: "equals",
      expectedValue: "Western Sydney, NSW",
    },
  ],
  assessmentCriteria: [],
  requiredDocuments: [],
  aiPolicy: "unknown",
  aiPolicySourceClause: "Not verified in this research pass — check full guidelines PDF.",
  automationPolicy: "unknown",
  guidelinesUrl: "https://www.nsw.gov.au/grants-and-funding/mvp-ventures-2025-2026-round-3",
  guidelinesRevisionDate: "unknown — page retrieved 2026-08-05, no revision date shown",
};
