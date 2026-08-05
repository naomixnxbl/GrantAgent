// Grant record shape — §5.1 of the plan.
//
// This is deliberately business-agnostic: it describes the GRANT, and would
// be identical for any applicant. Never mix WSTI/Skyline-specific facts in
// here — those belong only in the profile (src/profile).
//
// This file documents the shape via JSDoc rather than enforcing it with a
// validation library yet — add one (e.g. zod) once the ingestion pipeline
// is producing real records and the shape has proven itself against a few
// hand-modeled examples.

/**
 * @typedef {Object} GrantRecord
 * @property {string} sourcePortal
 * @property {string} administeringAgency
 * @property {"open-competitive"|"targeted"|"demand-driven"|"eoi-detailed"} processArchetype
 * @property {string} roundNumber
 * @property {{open: string, close: string, tz: string}} dates
 * @property {{floor: number, ceiling: number}} amount
 * @property {{percent: number, cashOrInKind: string, variesByClass: boolean}} coContribution
 * @property {string[]} eligibleExpenditure
 * @property {string[]} ineligibleExpenditure
 * @property {EligibilityRule[]} eligibilityRuleSet
 * @property {AssessmentCriterion[]} assessmentCriteria
 * @property {DocumentRequirement[]} requiredDocuments
 * @property {"permitted"|"prohibited"|"conditional"|"unknown"} aiPolicy
 * @property {string} aiPolicySourceClause
 * @property {"permitted"|"prohibited"|"conditional"|"unknown"} automationPolicy
 * @property {string} guidelinesUrl
 * @property {string} guidelinesRevisionDate
 */

/**
 * @typedef {Object} EligibilityRule
 * @property {string} criterionId
 * @property {string} criterionText - verbatim from the guidelines, never paraphrased
 * @property {string} guidelinesClauseRef
 * @property {"hard-statutory"|"hard-program"|"soft"} severity
 * @property {string} profileField - dot path into the profile (e.g. "abn.dgr_endorsed")
 * @property {"equals"|"not-equals"|"gte"|"lte"|"gt"|"lt"|"in"|"not-in"|"truthy"|"falsy"} operator
 * @property {*} [expectedValue] - comparison operand; unused by truthy/falsy
 * @property {RuleRemediation} [remediation] - what fixes a not-met result on this rule (§4.2.2).
 *   Hand-authored alongside the rule, since fixability is a fact about the grant's
 *   requirement, not something the engine can infer from the profile alone.
 */

/**
 * @typedef {Object} RuleRemediation
 * @property {"immediate"|"short-term"|"structural"|"workaround"|"unfixable"|"wait"} fixabilityClass
 * @property {string} action - what WSTI would have to do
 * @property {number|null} timelineDays - realistic days to complete the fix; null if not time-based (e.g. unfixable)
 * @property {string[]} [evidenceProduced] - documents/facts the fix produces
 * @property {string} [caveat] - e.g. "structural — seek your own advice"
 */

/**
 * @typedef {Object} AssessmentCriterion
 * @property {string} id
 * @property {string} text
 * @property {number} weight
 * @property {{min: number, max: number, unit: "words"|"chars"}} cap
 */

/**
 * @typedef {Object} DocumentRequirement
 * @property {string} role
 * @property {boolean} mandatory
 * @property {string[]} acceptedFormats
 */

export {};
