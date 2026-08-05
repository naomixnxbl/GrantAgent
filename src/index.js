// Entry point — quick manual check that the profile loads and the (stubbed)
// eligibility engine runs end to end. Replace with real test-fixture grants
// as Milestone 2 progresses.

import { loadProfile, getField } from "./profile/index.js";
import { evaluateGrant } from "./eligibility/index.js";

const profile = loadProfile();

console.log(`Loaded profile: ${getField(profile, "organisation.legal_name").value}`);
console.log(`DGR endorsed: ${getField(profile, "abn.dgr_endorsed").value}`);
console.log(`LGA: ${getField(profile, "location.lga").value}`);

// Placeholder grant — replace with a real hand-modeled one from
// test-fixtures/grants/ once it exists.
const placeholderGrant = {
  sourcePortal: "placeholder",
  roundNumber: "2026",
  eligibilityRuleSet: [],
};

const verdict = evaluateGrant(placeholderGrant, profile);
console.log("Verdict:", verdict);
