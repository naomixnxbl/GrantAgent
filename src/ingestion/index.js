// Ingestion pipeline — §6 component 1.
//
// Source adapters → normalised GrantRecord[] (§5.1). Each adapter is
// independent and pluggable; the pipeline itself just runs them and
// concatenates normalised output, so adding a new source never touches the
// eligibility engine, remediation resolver or ranking service downstream.
//
// STATUS: only the `manualAdapter` is real. The scraping adapters for NSW
// Grants & Funding Finder and business.gov.au/GrantConnect (§4.1, §8) are
// NOT implemented here — §9 flags that neither site's terms of use for
// automated access have been checked yet, and that's a "verify before
// building" gate, not something to route around quietly. Their functions
// below throw rather than silently returning nothing, so a caller can't
// mistake "not built" for "ran and found zero grants".
//
// The manual adapter is how Milestone 2 actually works today: grants are
// hand-modeled from published guidelines (see test-fixtures/grants/) and fed
// in directly. That's not a workaround — §5.1/§6.1 don't require automation,
// just a normalised GrantRecord at the other end, and hand-modeling is the
// documented Milestone 2 approach before Milestone 3 automates it.

/**
 * A source adapter fetches and normalises grants from one source.
 * @typedef {Object} SourceAdapter
 * @property {string} name
 * @property {() => Promise<import("../grants/schema.js").GrantRecord[]>} fetchGrants
 */

/**
 * Wraps a fixed list of already-normalised GrantRecords (e.g. hand-modeled
 * from guidelines, or loaded from test-fixtures/grants/) as a source
 * adapter, so the pipeline can treat "hand-modeled" and "automated" sources
 * identically.
 * @param {import("../grants/schema.js").GrantRecord[]} grants
 * @returns {SourceAdapter}
 */
export function manualAdapter(grants) {
  return {
    name: "manual",
    async fetchGrants() {
      return grants;
    },
  };
}

/** @returns {SourceAdapter} */
export function nswFinderAdapter() {
  return {
    name: "nsw-grants-finder",
    async fetchGrants() {
      throw new Error(
        "nswFinderAdapter is not implemented. NSW Grants & Funding Finder has no known public API " +
          "(§8) — before scraping it, verify the site's terms of use (§9 open question). " +
          "Until then, hand-model grants via manualAdapter()."
      );
    },
  };
}

/** @returns {SourceAdapter} */
export function grantConnectAdapter() {
  return {
    name: "business.gov.au-grantconnect",
    async fetchGrants() {
      throw new Error(
        "grantConnectAdapter is not implemented. GrantConnect's structured-search interface is " +
          "unverified (§8) — confirm its interface and terms before building this adapter. " +
          "Until then, hand-model grants via manualAdapter()."
      );
    },
  };
}

/**
 * Runs every adapter and concatenates their normalised output. An adapter
 * that throws fails the whole ingestion run rather than silently dropping
 * its grants — a partial ingest that looks complete is worse than a loud
 * failure (same principle as §4.2.1's "never silently drop a grant").
 *
 * @param {SourceAdapter[]} adapters
 * @returns {Promise<import("../grants/schema.js").GrantRecord[]>}
 */
export async function ingest(adapters) {
  const results = await Promise.all(adapters.map((a) => a.fetchGrants()));
  return results.flat();
}
