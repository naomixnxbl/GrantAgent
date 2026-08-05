// Eligibility engine — §6 component 3.
//
// HARD RULE (§6): this is deterministic code. It never calls an LLM to decide
// a verdict. An LLM may later render a stored reason into friendlier prose —
// it never invents the reason itself.
//
// TODO (rest of Milestone 2): hand-model the first 3 real grants in
// test-fixtures/grants/ — see the PROJECT-PLAN.md "Next action" list
// (MVP Ventures, CBP 2026, City of Sydney Small Business Grant).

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
    evaluateRule(rule, profile, grant)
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
function evaluateRule(rule, profile, grant) {
  const fact = getField(profile, rule.profileField);
  const compare = OPERATORS[rule.operator];

  const result = {
    criterionId: rule.criterionId,
    criterionText: rule.criterionText,
    guidelinesClauseRef: rule.guidelinesClauseRef,
    outcome: "indeterminate",
    severity: rule.severity,
    profileFactUsed: null,
    remediation: null,
  };

  if (fact == null || fact.value === "unknown" || !compare) {
    result.remediation = buildIndeterminateRemediation(rule);
    return result;
  }

  result.profileFactUsed = {
    fieldPath: rule.profileField,
    value: fact.value,
    source: fact.source,
    asAt: fact.as_at,
  };
  result.outcome = compare(fact.value, rule.expectedValue) ? "met" : "not-met";

  if (result.outcome === "not-met") {
    result.remediation = buildNotMetRemediation(rule, grant);
  }

  return result;
}

/**
 * A missing/unknown profile fact is always "immediate" to fix: go find out
 * the fact. This doesn't depend on rule.remediation (that's about fixing the
 * underlying business reality, not filling in a data gap) so it's built the
 * same way regardless of whether the grant author supplied one.
 */
function buildIndeterminateRemediation(rule) {
  return {
    fixabilityClass: "immediate",
    action: `Confirm the profile fact at "${rule.profileField}" — currently missing or unconfirmed.`,
    timelineDays: null,
    inTimeForThisDeadline: null,
    evidenceProduced: [],
    caveat: null,
    // Populated across the whole grant set by src/remediation's aggregator,
    // not knowable from a single grant's evaluation (§4.2.2).
    otherGrantsUnlocked: [],
  };
}

/**
 * A not-met result is only as good as the remediation info the grant author
 * hand-modeled onto the rule (§5.1 RuleRemediation). Without it, the failure
 * is real but the fix is unknown — surfaced honestly as "unfixable" rather
 * than guessed, per §4.2.2's "don't manufacture hope".
 */
function buildNotMetRemediation(rule, grant) {
  const r = rule.remediation;
  if (!r) {
    return {
      fixabilityClass: "unfixable",
      action: null,
      timelineDays: null,
      inTimeForThisDeadline: null,
      evidenceProduced: [],
      caveat: "Not yet classified — no remediation modeled for this rule.",
      otherGrantsUnlocked: [],
    };
  }

  return {
    fixabilityClass: r.fixabilityClass,
    action: r.action,
    timelineDays: r.timelineDays ?? null,
    inTimeForThisDeadline: inTimeForDeadline(r.timelineDays, grant),
    evidenceProduced: r.evidenceProduced || [],
    caveat: r.caveat || null,
    otherGrantsUnlocked: [],
  };
}

/**
 * Whether a fix with the given timeline would still land before the grant's
 * close date. Null (not "false") when either side of the comparison is
 * unknown — this is a fact we can't determine, not one we're asserting no to.
 */
function inTimeForDeadline(timelineDays, grant) {
  if (timelineDays == null || !grant?.dates?.close) return null;
  const daysUntilClose = (new Date(grant.dates.close) - Date.now()) / (1000 * 60 * 60 * 24);
  return daysUntilClose >= timelineDays;
}
