// Tracker — deadlines & acquittals, §4.5, §6.9.
//
// Tracks the lifecycle of grants Skyline has applied for, past the point
// where the eligibility engine and export pack stop being useful: has it
// been submitted, when's a decision due, and — if awarded — what acquittal
// obligations exist and when are they due. Deterministic, file-backed,
// same pattern as the profile service (§6 component 2): one JSON file
// behind a narrow interface, so a real database can replace it later
// without touching callers.
//
// This does NOT integrate with a calendar or send reminders — §4.5 describes
// tracking, not notification delivery, and wiring outbound notifications
// (email/Slack) is exactly the kind of "affects shared systems" integration
// that shouldn't be built without the user picking a channel first.

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TRACKER_PATH = path.join(__dirname, "../../data/tracker-state.json");

/**
 * @typedef {Object} AcquittalObligation
 * @property {string} description
 * @property {string} dueAt - ISO date
 * @property {boolean} completed
 */

/**
 * @typedef {Object} TrackedApplication
 * @property {string} grantId - matches the §5.5 verdict record's `grant` field (sourcePortal:roundNumber)
 * @property {"drafting"|"submitted"|"awarded"|"declined"|"withdrawn"} status
 * @property {string|null} submittedAt
 * @property {string|null} decisionDueAt
 * @property {AcquittalObligation[]} acquittalObligations
 */

function loadState() {
  if (!fs.existsSync(TRACKER_PATH)) return { applications: [] };
  return JSON.parse(fs.readFileSync(TRACKER_PATH, "utf8"));
}

function saveState(state) {
  fs.mkdirSync(path.dirname(TRACKER_PATH), { recursive: true });
  fs.writeFileSync(TRACKER_PATH, JSON.stringify(state, null, 2));
}

/**
 * Adds a new tracked application, or updates fields on an existing one
 * (matched by grantId) — e.g. moving status from "drafting" to "submitted".
 * @param {Partial<TrackedApplication> & { grantId: string }} entry
 * @returns {TrackedApplication}
 */
export function trackApplication(entry) {
  const state = loadState();
  const existing = state.applications.find((a) => a.grantId === entry.grantId);

  if (existing) {
    Object.assign(existing, entry);
    saveState(state);
    return existing;
  }

  const application = {
    grantId: entry.grantId,
    status: entry.status || "drafting",
    submittedAt: entry.submittedAt ?? null,
    decisionDueAt: entry.decisionDueAt ?? null,
    acquittalObligations: entry.acquittalObligations || [],
  };
  state.applications.push(application);
  saveState(state);
  return application;
}

/** @returns {AcquittalObligation} */
export function addAcquittalObligation(grantId, obligation) {
  const state = loadState();
  const application = state.applications.find((a) => a.grantId === grantId);
  if (!application) {
    throw new Error(`No tracked application for grantId "${grantId}" — call trackApplication() first.`);
  }
  const entry = { description: obligation.description, dueAt: obligation.dueAt, completed: false };
  application.acquittalObligations.push(entry);
  saveState(state);
  return entry;
}

export function markAcquittalComplete(grantId, description) {
  const state = loadState();
  const application = state.applications.find((a) => a.grantId === grantId);
  const obligation = application?.acquittalObligations.find((o) => o.description === description);
  if (!obligation) {
    throw new Error(`No acquittal obligation "${description}" found for grantId "${grantId}".`);
  }
  obligation.completed = true;
  saveState(state);
  return obligation;
}

/**
 * Everything with a decision or acquittal due within `withinDays`, soonest
 * first. Both kinds are returned in one list since both are "things that
 * need action soon" from the applicant's point of view.
 */
export function upcomingDeadlines(withinDays = 30) {
  const state = loadState();
  const now = Date.now();
  const horizon = now + withinDays * 24 * 60 * 60 * 1000;
  const items = [];

  for (const app of state.applications) {
    if (app.decisionDueAt) {
      const t = new Date(app.decisionDueAt).getTime();
      if (t >= now && t <= horizon) {
        items.push({ grantId: app.grantId, type: "decision", dueAt: app.decisionDueAt });
      }
    }
    for (const obligation of app.acquittalObligations) {
      if (obligation.completed) continue;
      const t = new Date(obligation.dueAt).getTime();
      if (t >= now && t <= horizon) {
        items.push({ grantId: app.grantId, type: "acquittal", description: obligation.description, dueAt: obligation.dueAt });
      }
    }
  }

  return items.sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));
}

/** Acquittal obligations whose due date has passed and aren't marked complete. */
export function overdueAcquittals() {
  const state = loadState();
  const now = Date.now();
  const items = [];

  for (const app of state.applications) {
    for (const obligation of app.acquittalObligations) {
      if (!obligation.completed && new Date(obligation.dueAt).getTime() < now) {
        items.push({ grantId: app.grantId, description: obligation.description, dueAt: obligation.dueAt });
      }
    }
  }

  return items;
}

export function listApplications() {
  return loadState().applications;
}
