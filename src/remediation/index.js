// Remediation resolver — §6 component 4.
//
// Deterministic. Reads the §5.5 verdict records produced by src/eligibility
// (each not-met/indeterminate result already carries a per-rule remediation
// block — see src/eligibility's buildNotMetRemediation/buildIndeterminateRemediation)
// and aggregates across the whole grant set to answer "what one change
// unlocks the most?" (§4.2.2) — the headline insight the whole tool exists
// to produce.

/**
 * Groups every not-met/indeterminate remediation across a set of verdict
 * records by the action it names, so "DGR endorsement unlocks 14 grants"
 * falls out of the data rather than needing a separate analysis (§5.5).
 *
 * Also back-fills each remediation block's `otherGrantsUnlocked` in place —
 * a single grant's evaluator can't know that on its own; only the aggregate
 * view, over every grant, can.
 *
 * @param {object[]} verdictRecords - the §5.5 records from src/eligibility
 * @returns {object} { byAction: { [actionKey]: AggregatedAction } }
 */
export function aggregateRemediation(verdictRecords) {
  const byAction = {};

  for (const record of verdictRecords) {
    for (const rule of record.perRuleResults || []) {
      if (rule.outcome !== "not-met" && rule.outcome !== "indeterminate") continue;
      const remediation = rule.remediation;
      if (!remediation || !remediation.action) continue;

      const key = actionKey(remediation);
      if (!byAction[key]) {
        byAction[key] = {
          fixabilityClass: remediation.fixabilityClass,
          action: remediation.action,
          grantsUnlocked: [],
        };
      }
      byAction[key].grantsUnlocked.push({
        grant: record.grant,
        criterionId: rule.criterionId,
      });
    }
  }

  // Back-fill otherGrantsUnlocked on each remediation block now that the
  // full cross-grant picture exists.
  for (const record of verdictRecords) {
    for (const rule of record.perRuleResults || []) {
      const remediation = rule.remediation;
      if (!remediation || !remediation.action) continue;
      const key = actionKey(remediation);
      remediation.otherGrantsUnlocked = byAction[key].grantsUnlocked
        .map((g) => g.grant)
        .filter((grantId) => grantId !== record.grant);
    }
  }

  for (const entry of Object.values(byAction)) {
    entry.count = entry.grantsUnlocked.length;
  }

  return { byAction };
}

function actionKey(remediation) {
  return `${remediation.fixabilityClass}::${remediation.action}`;
}
