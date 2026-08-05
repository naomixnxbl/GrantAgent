// Eligibility engine — §6 component 3.
//
// HARD RULE (§6): this is deterministic code. It never calls an LLM to decide
// a verdict. An LLM may later render a stored reason into friendlier prose —
// it never invents the reason itself.
//
// TODO (rest of Milestone 2): hand-model the first 3 real grants in
// test-fixtures/grants/ — see the PROJECT-PLAN.md "Next action" list
// (MVP Ventures, CBP 2026, City of Sydney Small Business Grant) — and wire
// the remediation resolver (src/remediation) into the not-met/indeterminate
// branch below.

import { getField } from "../profile/index.js";

const OPERATORS = {
  equals: (actual, expected) => actual === expected,
  "not-equals": (actual, expected) => actual !== expected,
  gte: (actual, expected) => actual >= expected,
  lte: (actual, expected) => actual <= expected,
  gt: (actual, expected) => actual > expected,
  lt: (actual, expected) => actual < expected,
  in: (actual, expected) => Array.isArray(expected) && expected.includes(actual),
  "not-in": (actual, expected) => Array.isArray(expected) && !expected.includes(actual),
  truthy: (actual) => Boolean(actual),
  falsy: (actual) => !actual,
};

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
 * Evaluates a single eligibility rule against the profile fact at
 * rule.profileField, using rule.operator/rule.expectedValue (§5.1).
 *
 * Never guesses: a missing field, an explicit "unknown" value, or an
 * unrecognised operator all produce "indeterminate" (→ NEEDS-INPUT), never
 * a silently wrong PASS or FAIL (§5.2).
 */
function evaluateRule(rule, profile) {
  const fact = getField(profile, rule.profileField);
  const compare = OPERATORS[rule.operator];

  const result = {
    criterionId: rule.criterionId,
    criterionText: rule.criterionText,
    guidelinesClauseRef: rule.guidelinesClauseRef,
    outcome: "indeterminate",
    severity: rule.severity,
    profileFactUsed: null,
    remediation: null, // TODO: see src/remediation
  };

  if (fact == null || fact.value === "unknown" || !compare) {
    return result;
  }

  result.profileFactUsed = {
    fieldPath: rule.profileField,
    value: fact.value,
    source: fact.source,
    asAt: fact.as_at,
  };
  result.outcome = compare(fact.value, rule.expectedValue) ? "met" : "not-met";
  return result;
}
