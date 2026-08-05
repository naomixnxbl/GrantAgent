// Entry point — quick manual check that the profile loads and the (stubbed)
// eligibility engine runs end to end. Replace with real test-fixture grants
// as Milestone 2 progresses.

import { loadProfile, getField } from "./profile/index.js";
import { evaluateGrant } from "./eligibility/index.js";

const profile = loadProfile();

console.log(`Loaded profile: ${getField(profile, "organisation.legal_name").value}`);
console.log(`DGR endorsed: ${getField(profile, "abn.dgr_endorsed").value}`);
console.log(`LGA: ${getField(profile, "location.lga").value}`);

// Placeholder grant exercising all three verdict paths against the real
// evaluator — replace with a real hand-modeled one from test-fixtures/grants/
// once it exists (see PROJECT-PLAN.md Next Action #4).
const placeholderGrant = {
  sourcePortal: "placeholder",
  roundNumber: "2026",
  eligibilityRuleSet: [
    {
      criterionId: "loc-1",
      criterionText: "Applicant's main business location must be in NSW.",
      guidelinesClauseRef: "cl. 4.1",
      severity: "hard-statutory",
      profileField: "abn.main_business_location",
      operator: "equals",
      expectedValue: "Western Sydney, NSW",
    },
    {
      criterionId: "dgr-1",
      criterionText: "Applicant must hold current DGR endorsement.",
      guidelinesClauseRef: "cl. 5.2",
      severity: "hard-program",
      profileField: "abn.dgr_endorsed",
      operator: "equals",
      expectedValue: true,
    },
    {
      criterionId: "ins-1",
      criterionText: "Applicant must hold public liability cover at the specified level.",
      guidelinesClauseRef: "cl. 6.3",
      severity: "hard-program",
      profileField: "insurance.cover_level",
      operator: "gte",
      expectedValue: 10000000,
    },
  ],
};

const verdict = evaluateGrant(placeholderGrant, profile);
console.log("Verdict:", JSON.stringify(verdict, null, 2));
