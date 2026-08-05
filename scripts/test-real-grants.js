// Milestone 2, Next Action #4: run the eligibility engine + remediation
// resolver against the 3 real, hand-modeled grants in test-fixtures/grants/,
// over the Skyline (fictional-but-shaped-like-WSTI) profile, and print full
// §5.5 verdict records plus the aggregate remediation view (§4.2.2).
//
// This is a smoke test, not a unit test suite — there's no assertion
// framework wired up yet. It's here so a human (or the next work session)
// can eyeball real verdicts against real guidelines and sanity-check the
// engine, per the plan's "validate that the engine emits correct verdicts
// with reasons and remediation, not just PASS/FAIL."

import { loadProfile, getField } from "../src/profile/index.js";
import { evaluateGrant } from "../src/eligibility/index.js";
import { aggregateRemediation } from "../src/remediation/index.js";
import { mvpVentures202526R3, cbp2026, cityOfSydneySmallBusinessGrant } from "../test-fixtures/grants/index.js";

const profile = loadProfile();
console.log(`Profile: ${getField(profile, "organisation.legal_name").value} (fictional test fixture)\n`);

const grants = [
  ["MVP Ventures 2025-26 R3", mvpVentures202526R3],
  ["Community Building Partnership 2026", cbp2026],
  ["City of Sydney Small Business Grant", cityOfSydneySmallBusinessGrant],
];

const verdicts = grants.map(([label, grant]) => {
  const verdict = evaluateGrant(grant, profile);
  return { label, grant, verdict };
});

for (const { label, verdict } of verdicts) {
  console.log(`\n=== ${label} — ${verdict.verdict} ===`);
  for (const rule of verdict.perRuleResults) {
    const line = `  [${rule.outcome.toUpperCase()}] ${rule.criterionId}: ${rule.criterionText}`;
    console.log(line);
    if (rule.outcome === "met") {
      console.log(`    fact: ${JSON.stringify(rule.profileFactUsed?.value)}`);
    } else if (rule.remediation) {
      console.log(
        `    remediation: [${rule.remediation.fixabilityClass}] ${rule.remediation.action ?? "(none modeled)"}` +
          (rule.remediation.inTimeForThisDeadline === null
            ? ""
            : ` — in time: ${rule.remediation.inTimeForThisDeadline}`)
      );
      if (rule.remediation.caveat) console.log(`    caveat: ${rule.remediation.caveat}`);
    }
  }
}

const aggregate = aggregateRemediation(verdicts.map((v) => v.verdict));
console.log("\n\n=== Aggregate remediation (§4.2.2: what one change unlocks the most) ===");
for (const entry of Object.values(aggregate.byAction).sort((a, b) => b.count - a.count)) {
  console.log(`  [${entry.fixabilityClass}] ${entry.action} — unlocks ${entry.count} grant(s):`);
  for (const g of entry.grantsUnlocked) console.log(`    - ${g.grant} (${g.criterionId})`);
}

console.log("\n\n=== otherGrantsUnlocked back-fill check (should be non-empty for the DGR/shared fixes) ===");
for (const { label, verdict } of verdicts) {
  for (const rule of verdict.perRuleResults) {
    if (rule.remediation?.otherGrantsUnlocked?.length) {
      console.log(`  ${label} / ${rule.criterionId}: unlocks ${JSON.stringify(rule.remediation.otherGrantsUnlocked)}`);
    }
  }
}
