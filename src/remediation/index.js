// Remediation resolver — §6 component 4.
//
// Deterministic. Classifies each failing criterion by fixability (§4.2.2:
// immediate / short-term / structural / workaround / unfixable / wait), and
// aggregates across the whole grant set to answer "what one change unlocks
// the most?" — the headline insight the whole tool is built to produce.

/**
 * @param {object[]} verdictRecords - the §5.5 records from src/eligibility
 * @returns {object} aggregated remediation view, grouped by fixability action
 */
export function aggregateRemediation(verdictRecords) {
  // TODO: implement once evaluateGrant() is producing real not-met results
  // with remediation blocks attached (see src/eligibility/index.js TODO).
  return { byAction: {} };
}
