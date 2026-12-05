# Nous 2.2.1 — Content observation and capture

Baseline: `a5a779c` (Nous 2.2, after the media-resolution merge). Validation uses
the existing local Playwright/Chromium tooling, with no new runtime dependencies,
permissions, backend, tabs or companion application. The README remains two
sentences. [Install/update](../content/USAGE.md#install-or-update) using the
[bookmarklet](../../Nous_Bookmarklet.txt), [preview](../../Nous_Preview.html) or
[Chrome ZIP](../../chrome-extension/Nous-Chrome.zip).

## Reproduction and findings

The baseline was run before edits against an accessible dynamic HTML fixture.
After hydration its rendered body contained `Visible public help added after
hydration.` and `Visible bare page text.`. The engine returned one record:
`page-title`, with a valid `sourceDocumentUrl` and a selector ending in `title`;
the collection's `captures` array was empty. This reproduces the reported shape
without assuming the title is evidence of a successfully extracted body.
[Before](BEFORE.json) and [after](AFTER.json) are actual browser outputs.

There are two separate causes, plus two capture-path integrity problems:

1. **Metadata is independent of rendering.** `metadata()` deliberately emits a
   title record before the rendered DOM traversal. Its document URL and element
   selector prove where that declaration came from, even if the body is still
   loading, filtered, inaccessible or unsupported by the structured selectors.
2. **The generic structured rules missed valid text owners.** Visible custom
   elements, table cells and bare body text could be ignored. A MutationObserver
   did discover changes, but rerunning the same rules still produced no text.
   Layoutless `display: contents` owners need text-range visibility rather than
   requiring the owning element to have a box.
3. **Observation is not persistence.** Live records have `observations`; only
   combined saved records acquire `captures` links. The top-level collection
   contains manually saved pages. Either array may legitimately be empty before
   **Capture page** is used. The old record detail displayed an unexplained
   `captures: []`, making this easy to mistake for a failed extraction.
4. **Completion and retention could mislead callers.** `whenIdle()` considered
   running traversal jobs but not queued mutation/idle work. Capture could use a
   stale observation. Separately, retention could discard a new capture whose
   provenance header could not fit, while `capture()` still returned a record.
   A storage write failure kept data only in memory and needed explicit status.

After the fix the same fixture produces its title plus both rendered text
records, with source selectors and **65 retained rendered characters**. The
method is `rendered-text-fallback`; capture count correctly remains zero until
the explicit capture action, then becomes one. No saved capture links or webpage
content are fabricated to fill an array.

## Spokeo live check

Ordinary navigation was attempted to `https://www.spokeo.com/` and
`https://www.spokeo.com/about`, with no login, people search, profile navigation,
user-agent spoofing, challenge interaction or alternate proxy. Both failed with
`net::ERR_TUNNEL_CONNECTION_FAILED` before an inspectable site document loaded.
[Actual live-probe output](SPOKEO.json) records these outcomes.

The environment's observed, enforced HTTP policy allows GitHub hosts only;
Spokeo is not granted. A narrow grant was requested, but no applied grant was
observed during this validation. This is a test-environment limitation, **not
evidence that Spokeo is empty, protected by a particular challenge, or fixed**.
Live extraction on its current DOM remains unverified. The synthetic lookup/help
fixture models dynamic rendering; it is not a copy of Spokeo's current markup.

The optional [live probe](../../scripts/probe-spokeo.cjs) is reproducible from an
environment with ordinary authorized network access:

```sh
NOUS_LIVE_SPOKEO=1 node scripts/probe-spokeo.cjs
```

It reports aggregate counts, readiness, title provenance, extraction/capture
status and failures, without exporting webpage text. A network failure is
reported as unavailable navigation, never as a successful extraction test.

## Implemented pipeline

| Stage | Behavior and verification |
| --- | --- |
| Context and readiness | Distinguish no live rendering context, a loading/missing body, an accessible empty body, excluded regions and known access challenges. Observe DOMContentLoaded/readystatechange, window load/pageshow/resize and loaded stylesheets while Live is enabled. `complete` does not mean a SPA has finished future hydration. |
| Structured extraction | Retain the generic/Reddit hierarchy, field detection, metadata, privacy filters, stable identities, deduplication and existing incremental traversal/caps. Metadata and semantic marker strings do not count as extracted body text. |
| Fallback | During the same traversal, inspect only visible direct text-node ranges not covered by a structured text owner. Recover custom elements, table cells, bare text and display-contents owners. Retain source element/text-node positions, classification and medium-confidence attribution; label the method. Preserve distinct records and existing parent relations. |
| Filtering | Keep hidden/aria-hidden/zero-opacity, private/session/editable, scripts/styles/templates, canvas fallback markup, inspector DOM, closed roots and inaccessible frames out of the text fallback. Known challenge documents/frames are reported as protected and excluded; no challenge is solved. |
| Incremental work | Reuse the existing coalesced dirty scopes and finite traversal batches. `whenIdle()` also drains queued work; Capture page has a bounded wait and reports timeout. Leaving/backgrounding/closing retains the existing observer/timer cleanup. |
| Capture commit | Recheck source identity and current visibility/privacy before saving. Report pending work, unavailable/protected/restricted/loading documents, changed sources and genuinely unsavable empty captures with explicit codes. Metadata-only saves are labeled. |
| Persistence | Restore previous history if the new capture cannot retain records/provenance within configured limits. Keep quota-denied captures in memory, report nonpersistence and allow collection export before leaving. Clear/import/retention statuses remain distinct. |
| Serialization | Preserve the version 3 packed collection and version 2 import support, `nous-records-v2.1` record schema, stable IDs, provenance and extra fields. Add root collection diagnostics rather than synthesizing entries. Preserve exact resource Copy and the shared sanitized export policy. |

## Diagnostics and usage

Open **Content → Extraction diagnostics**. The existing health line and empty
state also explain the current observation. Record details label the extraction
method and distinguish live observations from saved capture links. Choose a
saved capture to inspect its recorded diagnostics; older captures explicitly
say detailed diagnostics were not recorded.

- `documentReadiness`: readyState, document element/body presence, rendering
  context and background visibility.
- `elementsDiscovered`, `elementsAccepted`, `elementsRejected`,
  `rejectionReasons`: actual evaluated elements in this pass. Pruned descendants
  are not enumerated or guessed; semantic/availability records are distinct from
  rendered characters.
- `charactersExtracted`, `primaryCharactersExtracted`, `method`,
  `fallbackTextNodes`: retained rendered-record characters and observed methods.
  Related link/field records can repeat text; these are not unique glyph or full
  document counts. Declared metadata and structural marker labels are excluded.
- `errors`, bounded `errorSamples`: per-element/metadata failures and partial
  status, without aborting unaffected extraction. Existing stats retain limit,
  malformed metadata and inaccessible-frame reasons.
- `capture`: commit status, attempts, failure count/code, message, time and saved
  capture count; `storageError` identifies nonpersistence. Collection exports
  explain an empty `captures` array separately from current extraction.

Read the diagnostics before treating zero primary characters as an empty page.
Use **Capture page**, then **Captures and options → Save collection** to export
saved pages. **Copy record/results** exports observations without implicitly
saving them. A still-loading app may require keeping Live enabled or rescanning
after the public content is rendered normally.

## Executed verification

[Full command output](TEST_RESULTS.txt), [results/package hashes](RESULTS.json)
and [benchmark output](BENCHMARK.json) accompany this report. All **31
non-benchmark regression scripts** were invoked through **46 runs: 41 passed,
5 explicitly skipped, 0 failed**.

The new suite runs **16 cases in each of source, bookmarklet, preview and Chrome**
(64 case executions): title/empty-capture semantics, hydration/custom/body text,
queued mutation completion, five export formats, identity/persistence/import,
structured ownership, privacy, display-contents export (including a late text
node after 2,100 children), open roots, CSS/document readiness, protected versus
empty/unavailable documents, quota failure, retention rollback, isolated element
errors, large whitespace-heavy articles/truncation and actual UI controls.

Challenge-looking title words alone do not reject a public article; the challenge
test includes that collision. The existing media suite's 120 case executions also pass, including native
MP4/WebM/MOV/HLS playback. The remaining checks cover fonts, resource preservation,
all exports/redaction, Wikipedia/Reddit accuracy, incremental updates, captures,
history/import/limits, Sources, Reveal, Trace, settings and extension engine/
launcher contracts. No existing assertions were removed; four tests update only
the expected app version to 2.2.1.

The five skips are four historical source-preservation comparisons lacking their
old 1.3/1.4/1.5 baselines, plus real unpacked Chrome extension installation blocked
by administrator policy. The current 2.2 resource-preservation comparison ran
and passed. Spokeo's two unavailable live navigations are separate limitations,
not counted as passing regressions. Physical iPhone Safari is unverified.

Builds were regenerated twice with identical hashes; ZIP integrity, checksum,
exact embedded-source provenance and permissions checks passed. Reproduce:

```sh
node build.cjs
python3 chrome-extension/package.py
python3 chrome-extension/package.py --check
node tests/capture-diagnostics-browser.cjs
NOUS_ENTRY=bookmarklet node tests/capture-diagnostics-browser.cjs
NOUS_ENTRY=preview node tests/capture-diagnostics-browser.cjs
NOUS_ENTRY=chrome node tests/capture-diagnostics-browser.cjs
NOUS_CAPTURE_BASELINE=/path/to/a5a779c/content/engine.js node tests/capture-diagnostics-benchmark.cjs
```

## Costs and remaining limitations

Exact bytes compared with Nous 2.2 (`a5a779c`):

| Artifact | Before | After | Change |
| --- | ---: | ---: | ---: |
| Readable source | 268,463 | 285,373 | +16,910 (+6.30%) |
| Bookmarklet | 255,694 | 272,290 | +16,596 (+6.49%) |
| HTML preview | 537,732 | 571,353 | +33,621 (+6.25%) |
| Chrome engine | 269,114 | 286,024 | +16,910 (+6.28%) |
| Chrome ZIP | 88,073 | 92,531 | +4,458 (+5.06%) |

Measured in Chromium 156.0.8078.79, 390×844 mobile/touch emulation, 4× CPU throttle, two warmups and seven alternating measured passes per engine on 1,200 records/custom elements with whitespace. This is elapsed extraction time, including yields/publication; no asset reads, UI, physical Safari or heap measurement.

| Fixture | Before median | After median | Records before → after |
| --- | ---: | ---: | ---: |
| Structured paragraphs | 182.5 ms | 145.8 ms | 1,202 → 1,202 |
| Custom-element paragraphs | 47.3 ms | 212.9 ms | 2 → 1,202 |

The custom-element baseline omitted all 1,200 text records; recovering them requires more work. The structured fixture retained its output and scheduling. Its median maximum slice was 12.0 → 11.2 ms; custom elements were 10.2 → 10.9 ms. Warm-run medians vary and do not establish a general speedup. Benchmark hashes match the final engine. Package growth includes diagnostics, fallback and capture checks; no unchanged-size claim is made.

The fallback uses the existing 15,000-element pass budget, record/character caps,
20,000-character record bound, incremental scheduling and accessible-root limits.
It considers at most 15,000 direct child nodes per owner and bounds individual
text ranges. Truncation is explicit, including a single oversized text node.
Containers without direct text and existing structured text owners skip fallback
work; diagnostics aggregate retained text in one pass. No polling, forced lazy
loading, crawling, OCR, asset fetch, captured-script execution or backend is added.

Rendered text-node ranges do not recover pixels, closed roots, unloaded content,
inaccessible frames or protected data. Challenge recognition uses conservative
markers/title heuristics and is not a universal access classifier. Readiness is
an observation, not proof that future content cannot arrive. CSS animations,
canvas text and unusual rendering changes without observable events can still
require Rescan. Native style/layout calls and publication can exceed the nominal
8 ms traversal target; this is not a hard latency, decoder-memory or heap bound.

Storage belongs to each origin and can be blocked, evicted or read by that site's
scripts. Retention still deliberately trims older data under configured limits;
export before navigating if storage is unavailable. Publicness and sensitive-token
redaction remain heuristics. Real iPhone installation, range/layout behavior,
clipboard/download and storage limits, plus real desktop extension installation,
still need device checks. Historical reports describe earlier versions only.

Modified source: `content/engine.js`, `content/ui.js`, `content/panel.html` and
`content/panel.css`; version identifiers and generated distributions; new dynamic
fixtures, regression/benchmark scripts, optional live probe and current docs.
The media resolver, resource scanner, Reddit adapter and unrelated controls were
preserved.
