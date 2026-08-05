// Export pack generator — §4.3, §6.8.
//
// Produces a single human-readable bundle a person can actually submit with:
// the eligibility verdict, the pre-flight check results, and a document
// checklist. This is the deliberate stopping point in place of §4.4's
// portal autofill/auto-submit — that component is explicitly deferred (§9)
// pending ToU/legal review, so v1's "submission" is a human reading this
// pack and pasting/uploading into the portal themselves.
//
// Deterministic, no LLM involvement — this only reformats data that's
// already been produced by the eligibility engine and pre-flight validator.

/**
 * @param {import("../grants/schema.js").GrantRecord} grant
 * @param {object} eligibilityVerdict - §5.5 verdict record
 * @param {{ ready: boolean, checks: import("../preflight/index.js").PreflightCheck[] }} preflightResult
 * @param {object} [submissionPackage] - the SubmissionPackage passed into runPreflight, for the doc list
 * @returns {{ grant: string, generatedAt: string, submissionReady: boolean, markdown: string, json: object }}
 */
export function generateExportPack(grant, eligibilityVerdict, preflightResult, submissionPackage) {
  const grantLabel = grant.sourcePortal ? `${grant.sourcePortal}:${grant.roundNumber}` : "unknown-grant";
  const generatedAt = new Date().toISOString();

  const json = {
    grant: grantLabel,
    generatedAt,
    submissionReady: preflightResult.ready,
    eligibilityVerdict,
    preflightChecks: preflightResult.checks,
    documentChecklist: (grant.requiredDocuments || []).map((doc) => ({
      role: doc.role,
      mandatory: doc.mandatory,
      acceptedFormats: doc.acceptedFormats,
      status: submissionPackage?.documents?.[doc.role]?.present ? "provided" : "outstanding",
    })),
  };

  return {
    grant: grantLabel,
    generatedAt,
    submissionReady: preflightResult.ready,
    markdown: renderMarkdown(grant, grantLabel, generatedAt, json),
    json,
  };
}

function renderMarkdown(grant, grantLabel, generatedAt, json) {
  const lines = [];
  lines.push(`# Export pack — ${grantLabel}`);
  lines.push("");
  lines.push(`Generated: ${generatedAt}`);
  lines.push(`Submission ready: ${json.submissionReady ? "YES" : "NO — see failing/blocked checks below"}`);
  lines.push(`Guidelines: ${grant.guidelinesUrl}`);
  lines.push("");

  lines.push(`## Eligibility verdict: ${json.eligibilityVerdict.verdict}`);
  for (const rule of json.eligibilityVerdict.perRuleResults || []) {
    lines.push(`- [${rule.outcome.toUpperCase()}] ${rule.criterionId}: ${rule.criterionText} (${rule.guidelinesClauseRef})`);
    if (rule.remediation?.action) {
      lines.push(`  - Remediation: ${rule.remediation.action}`);
    }
  }
  lines.push("");

  lines.push("## Pre-flight checks");
  for (const check of json.preflightChecks) {
    lines.push(`- [${check.status.toUpperCase()}] ${check.description} — ${check.detail}`);
  }
  lines.push("");

  lines.push("## Document checklist");
  for (const doc of json.documentChecklist) {
    lines.push(`- [${doc.status === "provided" ? "x" : " "}] ${doc.role}${doc.mandatory ? " (mandatory)" : ""} — accepted: ${doc.acceptedFormats.join(", ")}`);
  }
  lines.push("");

  lines.push(
    "## Submission\n\nThis tool does not submit applications automatically (§4.4 is deliberately out of scope for v1 — see PROJECT-PLAN.md §9). Use this pack to complete the submission yourself on the portal above."
  );

  return lines.join("\n");
}
