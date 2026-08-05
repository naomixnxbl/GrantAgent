// Profile service — §6 component 2.
//
// v1 (this file): loads the single version-controlled profile from
// config/sme-profile.yaml behind one interface. v2 later: same interface,
// reads a row instead of a file. Nothing else in the codebase should know
// the difference — that's the whole point of §2.1 seam 2.

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import yaml from "js-yaml";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROFILE_PATH = path.join(__dirname, "../../config/sme-profile.yaml");

/**
 * Loads the current business profile.
 * @returns {object} the parsed profile, matching the §5.2 schema shape.
 */
export function loadProfile() {
  const raw = fs.readFileSync(PROFILE_PATH, "utf8");
  return yaml.load(raw);
}

/**
 * Reads a single field's { value, source, as_at } from the profile,
 * following a dot path like "financials.fte_count.paid_fte".
 * Returns null if the path doesn't resolve — callers should treat that
 * as NEEDS-INPUT, never silently default it.
 */
export function getField(profile, dotPath) {
  return dotPath.split(".").reduce((node, key) => (node == null ? null : node[key]), profile);
}
