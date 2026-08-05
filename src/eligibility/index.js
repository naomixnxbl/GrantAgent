// Eligibility engine — §6 component 3.
//
// HARD RULE (§6): this is deterministic code. It never calls an LLM to decide
// a verdict. An LLM may later render a stored reason into friendlier prose —
// it never invents the reason itself.
//
// TODO (rest of Milestone 2): implement evaluateGrant() for real once the
// first 3 hand-modeled grants exist in test-fixtures/grants/ — see the
// PROJECT-PLAN.md "Next action" list (MVP Ventures, CBP 2026, City of Sydney
// Small Business Grant).

import { getField } from "../profile/index.js";

/**
 * Evaluates one grant's eligibility rule set against a profile.
 * Must report ALL failing criteria, never short-circuit on the first.
 *
 * @param {import("../grants/schema.js").GrantRecord} grant
 * @param {object} profile
 * @returns {object} a §5.5-shaped verdict record: { grant, verdict, evaluatedAt, perRuleResults }
 */
export function evaluateGrant(grant, profile) {
  const perRuleResults = (grant.eligibilityRuleSet || []).map((rule) =>
    evaluateRule(rule, profile)
  );

  const hasFailure = perRuleResults.some((r) => r.outcome === "not-met");
  const hasIndeterminate = perRuleResults.some((r) => r.outcome === "indeterminate");

  const verdict = hasFailure ? "FAIL" : hasIndeterminate ? "NEEDS-INPUT" : "PASS";

  return {
    grant: grant.sourcePortal ? `${grant.sourcePortal}:${grant.roundNumber}` : "unknown-grant",
    verdict,
    evaluatedAt: new Date().toISOString(),
    perRuleResults,
  };
}

/**
 * Evaluates a single eligibility rule. This is the part that needs real
 * logic per rule type — currently a placeholder that always returns
 * indeterminate, which correctly surfaces as NEEDS-INPUT rather than a
 * silently wrong PASS or FAIL.
 */
function evaluateRule(rule, profile) {
  return {
    criterionId: rule.criterionId,
    criterionText: rule.criterionText,
    guidelinesClauseRef: rule.guidelinesClauseRef,
    outcome: "indeterminate", // TODO: real rule evaluation
    severity: rule.severity,
    profileFactUsed: null, // TODO: point at the actual profile field + provenance used
    remediation: null, // TODO: see src/remediation
  };
}
