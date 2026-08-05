// City of Sydney Small Business Grant — REAL grant, hand-modeled from the
// published application form PDF (Milestone 2, PROJECT-PLAN.md Next Action
// #4). This is also the grant §9's risk list quotes directly: "we cannot
// accept mandatory documentation once your application has been submitted."
//
// Source: https://cityofsydney.smartygrants.com.au/crgsbg/249473/download.pdf
// Retrieved: 2026-08-05.
//
// NOTE: the exact current round's close date and minimum insurance cover
// figure were not visible in the extracted PDF text — both left explicitly
// `null`/"unknown" rather than guessed, per §5.2's rule that an unconfirmed
// fact must produce NEEDS-INPUT, never a silent guess. A live ingestion run
// (§4.1) would pull these from the current SmartyGrants listing.
//
// This is the deliberately "hard FAIL" fixture: Skyline is in Parramatta,
// not the City of Sydney LGA, which is a wrong-council statutory bar no
// remediation can fix — exactly the "Unfixable" class in §4.2.2's table.

/** @type {import("../../src/grants/schema.js").GrantRecord} */
export const cityOfSydneySmallBusinessGrant = {
  sourcePortal: "cityofsydney.smartygrants.com.au",
  administeringAgency: "City of Sydney",
  processArchetype: "open-competitive",
  roundNumber: "unknown — current round not identified in this research pass",
  dates: {
    open: null,
    close: null, // not found in the extracted PDF text; NEEDS verification against the live SmartyGrants listing before this grant is shown as actionable
    tz: "Australia/Sydney",
  },
  amount: { floor: 10000, ceiling: 50000 },
  coContribution: { percent: null, cashOrInKind: "unknown", variesByClass: false },
  eligibleExpenditure: [],
  ineligibleExpenditure: [],
  eligibilityRuleSet: [
    {
      criterionId: "lga-city-of-sydney",
      criterionText:
        "Applicants must operate within the City of Sydney local government area (or demonstrate significant benefit to the local area).",
      guidelinesClauseRef: "Small Business Grant application form — Eligibility",
      severity: "hard-statutory",
      profileField: "location.lga",
      operator: "equals",
      expectedValue: "City of Sydney",
      remediation: {
        fixabilityClass: "unfixable",
        action: null,
        timelineDays: null,
        caveat:
          "Wrong council area — Skyline operates in Parramatta LGA, not City of Sydney. Relocating the business to chase one grant is not a real remediation option.",
      },
    },
    {
      criterionId: "abn-required",
      criterionText: "Applicants must hold an active Australian Business Number (ABN).",
      guidelinesClauseRef: "Small Business Grant application form — Eligibility",
      severity: "hard-statutory",
      profileField: "abn.abn_status",
      operator: "equals",
      expectedValue: "Active",
    },
    {
      criterionId: "public-liability-coc",
      criterionText: "Applicants must provide a current Certificate of Currency for public liability insurance.",
      guidelinesClauseRef: "Small Business Grant application form — Required documents",
      severity: "hard-program",
      profileField: "insurance.public_liability_held",
      operator: "truthy",
      remediation: {
        fixabilityClass: "short-term",
        action: "Obtain public liability insurance and get the Certificate of Currency issued.",
        timelineDays: 14,
        evidenceProduced: ["Certificate of Currency (public liability)"],
        caveat: "Minimum cover level not confirmed for this program — verify before relying on this figure.",
      },
    },
  ],
  assessmentCriteria: [],
  requiredDocuments: [
    { role: "Certificate of Currency (public liability)", mandatory: true, acceptedFormats: ["pdf"] },
    { role: "ABN verification", mandatory: true, acceptedFormats: ["pdf"] },
  ],
  aiPolicy: "unknown",
  aiPolicySourceClause: "Not verified in this research pass — check full guidelines PDF.",
  automationPolicy: "unknown",
  guidelinesUrl: "https://cityofsydney.smartygrants.com.au/crgsbg/249473/download.pdf",
  guidelinesRevisionDate: "unknown — no revision date visible in extracted PDF text",
};
