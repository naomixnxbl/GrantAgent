// Policy gate — §6.11.
//
// Every grant guideline may say something different about AI-assisted
// drafting and automation (some prohibit it outright, some allow it with
// disclosure, most say nothing). This gate is the single place that decides
// whether the drafting assistant (src/drafting) is allowed to run for a
// given grant — nothing else in the codebase should read
// grant.aiPolicy/automationPolicy directly, so the rule only has to be
// correct in one place.
//
// Fails closed: "unknown" is treated as NOT permitted, same NEEDS-INPUT
// discipline as the eligibility engine (§5.2) — silence in the guidelines is
// not the same as permission.

/**
 * @typedef {Object} PolicyGateResult
 * @property {boolean} draftingPermitted
 * @property {boolean} automationPermitted
 * @property {string} reason
 */

/**
 * @param {import("../grants/schema.js").GrantRecord} grant
 * @returns {PolicyGateResult}
 */
export function checkPolicyGate(grant) {
  const draftingPermitted = grant.aiPolicy === "permitted" || grant.aiPolicy === "conditional";
  const automationPermitted = grant.automationPolicy === "permitted";

  const reasons = [];
  reasons.push(
    grant.aiPolicy === "unknown"
      ? `AI drafting policy unknown for this grant — treated as not permitted until confirmed (source: ${grant.aiPolicySourceClause || "not verified"}).`
      : `AI drafting policy: ${grant.aiPolicy} (source: ${grant.aiPolicySourceClause || "not verified"}).`
  );
  reasons.push(
    grant.automationPolicy === "unknown"
      ? "Automation policy unknown for this grant — treated as not permitted until confirmed."
      : `Automation policy: ${grant.automationPolicy}.`
  );
  if (grant.aiPolicy === "conditional") {
    reasons.push("Conditional — check the source clause for required disclosure before using AI-drafted content.");
  }

  return { draftingPermitted, automationPermitted, reason: reasons.join(" ") };
}
