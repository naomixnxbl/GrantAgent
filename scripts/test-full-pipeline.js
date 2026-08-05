// End-to-end smoke test of everything built after the Milestone 2 real-grant
// spike: ingestion → eligibility → remediation → pre-flight → export pack →
// tracker → policy gate → drafting assistant. Same style as
// test-real-grants.js — a smoke test to eyeball, not an assertion suite.
//
// Uses CBP 2026 (test-fixtures/grants/cbp-2026.js) because it's the fixture
// closest to a PASS, so it exercises the "mostly ready, one document
// outstanding" path through pre-flight rather than an all-fail grant.

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { loadProfile } from "../src/profile/index.js";
import { evaluateGrant } from "../src/eligibility/index.js";
import { runPreflight } from "../src/preflight/index.js";
import { generateExportPack } from "../src/export/index.js";
import { trackApplication, addAcquittalObligation, upcomingDeadlines, overdueAcquittals } from "../src/tracker/index.js";
import { checkPolicyGate } from "../src/policy/index.js";
import { renderAnswer } from "../src/drafting/index.js";
import { manualAdapter, ingest, nswFinderAdapter } from "../src/ingestion/index.js";
import { cbp2026 } from "../test-fixtures/grants/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TRACKER_STATE_PATH = path.join(__dirname, "../data/tracker-state.json");
const OUTPUT_DIR = path.join(__dirname, "../output");

// This is a smoke test meant to be re-run repeatedly and produce the same
// result each time — reset tracker state first so it doesn't accumulate
// duplicate acquittal obligations across runs.
fs.rmSync(TRACKER_STATE_PATH, { force: true });

async function main() {
  console.log("=== Ingestion ===");
  const grants = await ingest([manualAdapter([cbp2026])]);
  console.log(`Ingested ${grants.length} grant(s) via manualAdapter.`);
  try {
    await nswFinderAdapter().fetchGrants();
  } catch (err) {
    console.log(`nswFinderAdapter correctly refuses to run: ${err.message}`);
  }

  const profile = loadProfile();
  const grant = grants[0];

  console.log("\n=== Eligibility ===");
  const verdict = evaluateGrant(grant, profile);
  console.log(`Verdict: ${verdict.verdict}`);
  for (const r of verdict.perRuleResults) console.log(`  [${r.outcome}] ${r.criterionId}`);

  console.log("\n=== Pre-flight (before insurance obtained) ===");
  const incompletePackage = {
    documents: {},
    answers: { wellbeing: "Draft answer text about community wellbeing impact." },
  };
  const preflight1 = runPreflight(grant, verdict, incompletePackage);
  console.log(`Ready: ${preflight1.ready}`);
  for (const c of preflight1.checks) console.log(`  [${c.status}] ${c.id}: ${c.detail}`);

  console.log("\n=== Export pack (snapshot while not ready) ===");
  const pack = generateExportPack(grant, verdict, preflight1, incompletePackage);
  console.log(pack.markdown);

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const packPath = path.join(OUTPUT_DIR, `${pack.grant.replace(/[^a-z0-9.-]/gi, "_")}-export-pack.md`);
  fs.writeFileSync(packPath, pack.markdown);
  console.log(`(written to ${path.relative(process.cwd(), packPath)})`);

  console.log("\n=== Tracker ===");
  const grantId = verdict.grant;
  trackApplication({ grantId, status: "drafting" });
  addAcquittalObligation(grantId, {
    description: "Submit project completion report",
    dueAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
  });
  addAcquittalObligation(grantId, {
    description: "Submit expenditure acquittal",
    dueAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  });
  console.log("Upcoming deadlines (30 days):", JSON.stringify(upcomingDeadlines(30), null, 2));
  console.log("Overdue acquittals:", JSON.stringify(overdueAcquittals(), null, 2));

  console.log("\n=== Policy gate ===");
  const gate = checkPolicyGate(grant);
  console.log(gate);

  console.log("\n=== Drafting assistant (template renderer, no LLM wired) ===");
  const draft = renderAnswer(grant, {
    criterionId: "wellbeing",
    criterionText: grant.assessmentCriteria[0].text,
    storedFacts: ["Skyline delivers digital-skills workshops to 40+ Western Sydney residents/quarter."],
  });
  console.log(draft);
}

main();
