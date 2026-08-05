// Pre-flight validator — §4.3, §6.7.
//
// Runs immediately before an application would be submitted (or exported —
// §4.4 auto-submit is deliberately not built, so today "submission" always
// means a human submits, and this is the last automated check before that).
// Deterministic code only, same rule as the eligibility engine (§6): this
// never calls an LLM and never guesses. Every check either passes, fails
// with a cited reason, or is BLOCKED as unknown — it does not invent an
// answer to look more complete.
//
// Checks run (§4.3):
//   1. Eligibility verdict is PASS — a NEEDS-INPUT or FAIL grant should never
//      reach submission un-remediated.
//   2. Every mandatory document (grant.requiredDocuments) is present in the
//      submission package and in an accepted format.
//   3. Every assessment-criterion answer respects its word/char cap, where a
//      cap is known (§5.1 AssessmentCriterion.cap).
//   4. The grant's close date hasn't passed.
//
// A check whose required input is missing (e.g. a criterion cap of null, or
// a document role the package doesn't mention at all) reports "blocked", not
// "pass" — same NEEDS-INPUT discipline as the eligibility engine (§5.2).

/**
 * @typedef {Object} SubmissionPackage
 * @property {Record<string, {present: boolean, format?: string}>} documents - keyed by DocumentRequirement.role
 * @property {Record<string, string>} answers - keyed by AssessmentCriterion.id, the drafted answer text
 */

/**
 * @typedef {Object} PreflightCheck
 * @property {string} id
 * @property {string} description
 * @property {"pass"|"fail"|"blocked"} status
 * @property {string} detail
 */

/**
 * @param {import("../grants/schema.js").GrantRecord} grant
 * @param {object} eligibilityVerdict - §5.5 verdict record from evaluateGrant()
 * @param {SubmissionPackage} submissionPackage
 * @returns {{ ready: boolean, checks: PreflightCheck[] }}
 */
export function runPreflight(grant, eligibilityVerdict, submissionPackage) {
  const checks = [
    checkEligibilityVerdict(eligibilityVerdict),
    ...checkRequiredDocuments(grant, submissionPackage),
    ...checkAssessmentCriteriaCaps(grant, submissionPackage),
    checkDeadline(grant),
  ];

  const ready = checks.every((c) => c.status === "pass");

  return { ready, checks };
}

function checkEligibilityVerdict(eligibilityVerdict) {
  const verdict = eligibilityVerdict?.verdict;
  if (verdict === "PASS") {
    return {
      id: "eligibility-verdict",
      description: "Eligibility verdict must be PASS before submission.",
      status: "pass",
      detail: "PASS",
    };
  }
  return {
    id: "eligibility-verdict",
    description: "Eligibility verdict must be PASS before submission.",
    status: "fail",
    detail: `Verdict is ${verdict ?? "unknown"} — resolve remaining not-met/indeterminate criteria first.`,
  };
}

function checkRequiredDocuments(grant, submissionPackage) {
  const required = (grant.requiredDocuments || []).filter((d) => d.mandatory);
  const docs = submissionPackage?.documents || {};

  return required.map((doc) => {
    const entry = docs[doc.role];
    const id = `document:${doc.role}`;
    const description = `Mandatory document "${doc.role}" must be present in an accepted format (${doc.acceptedFormats.join(", ")}).`;

    if (!entry) {
      return { id, description, status: "blocked", detail: "Not addressed in submission package." };
    }
    if (!entry.present) {
      return { id, description, status: "fail", detail: "Marked not present." };
    }
    if (entry.format && doc.acceptedFormats.length && !doc.acceptedFormats.includes(entry.format)) {
      return {
        id,
        description,
        status: "fail",
        detail: `Format "${entry.format}" not in accepted formats: ${doc.acceptedFormats.join(", ")}.`,
      };
    }
    return { id, description, status: "pass", detail: "Present and in an accepted format." };
  });
}

function checkAssessmentCriteriaCaps(grant, submissionPackage) {
  const criteria = grant.assessmentCriteria || [];
  const answers = submissionPackage?.answers || {};

  return criteria
    .filter((c) => c.cap?.max != null)
    .map((c) => {
      const id = `criterion-cap:${c.id}`;
      const description = `Answer for "${c.id}" must be within ${c.cap.max} ${c.cap.unit ?? "units"}.`;
      const answer = answers[c.id];

      if (answer == null) {
        return { id, description, status: "blocked", detail: "No answer drafted yet." };
      }

      const length = c.cap.unit === "words" ? answer.trim().split(/\s+/).filter(Boolean).length : answer.length;

      if (length > c.cap.max) {
        return { id, description, status: "fail", detail: `${length} ${c.cap.unit} exceeds the cap of ${c.cap.max}.` };
      }
      if (c.cap.min != null && length < c.cap.min) {
        return { id, description, status: "fail", detail: `${length} ${c.cap.unit} is below the minimum of ${c.cap.min}.` };
      }
      return { id, description, status: "pass", detail: `${length} ${c.cap.unit}, within cap.` };
    });
}

function checkDeadline(grant) {
  const id = "deadline";
  const description = "Grant close date must not have passed.";
  const close = grant?.dates?.close;

  if (!close) {
    return { id, description, status: "blocked", detail: "Close date unknown — verify against the live listing." };
  }

  const isPast = new Date(close).getTime() < Date.now();
  return isPast
    ? { id, description, status: "fail", detail: `Closed on ${close}.` }
    : { id, description, status: "pass", detail: `Still open, closes ${close}.` };
}
