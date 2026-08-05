// Drafting assistant — §6, the one component allowed to touch an LLM.
//
// HARD RULE (§6): this may only RENDER reasons/facts that deterministic code
// has already produced (eligibility verdicts, remediation actions,
// assessment-criterion text) into applicant-facing prose. It must never
// decide a verdict, invent a fact, or invent a remediation — those come from
// src/eligibility and src/remediation, already computed, before this module
// ever sees them.
//
// STATUS: scaffold only. No LLM is wired up. `renderAnswer()` always routes
// through checkPolicyGate() first and refuses to run if the grant's AI
// policy isn't confirmed "permitted"/"conditional" (§6.11) — and even when
// permitted, the actual model call is a pluggable `renderer` function that
// defaults to `templateRenderer`, a non-LLM fallback that concatenates the
// stored facts verbatim with no prose generation. Wiring a real model means
// passing a `renderer` that calls out to one; that's a live-integration
// decision (API key, model choice, cost) for the user to make explicitly,
// not something to default into silently.

import { checkPolicyGate } from "../policy/index.js";

/**
 * @typedef {Object} DraftingInput
 * @property {string} criterionId
 * @property {string} criterionText
 * @property {string[]} storedFacts - deterministic facts/reasons this answer must be grounded in (e.g. remediation actions, profile facts, past acquittal outcomes)
 * @property {{min: number|null, max: number|null, unit: string}} [cap]
 */

/**
 * A renderer turns grounded facts into prose. The default is not an LLM —
 * it's a plain, deterministic template, so the module is usable (and
 * testable) with zero external wiring.
 * @param {DraftingInput} input
 * @returns {string}
 */
export function templateRenderer(input) {
  const facts = input.storedFacts.length ? input.storedFacts.join(" ") : "(no supporting facts recorded)";
  return `${input.criterionText}\n\n${facts}`;
}

/**
 * @param {import("../grants/schema.js").GrantRecord} grant
 * @param {DraftingInput} input
 * @param {(input: DraftingInput) => string} [renderer] - defaults to templateRenderer; pass an LLM-backed renderer to enable real drafting assistance
 * @returns {{ permitted: boolean, reason: string, draft: string|null }}
 */
export function renderAnswer(grant, input, renderer = templateRenderer) {
  const gate = checkPolicyGate(grant);

  if (!gate.draftingPermitted) {
    return { permitted: false, reason: gate.reason, draft: null };
  }

  const draft = renderer(input);
  return { permitted: true, reason: gate.reason, draft };
}
