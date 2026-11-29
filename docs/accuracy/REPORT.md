# Nous 2.1 — extraction accuracy and integrity

Implemented and checked on November 29, 2026, against main commit `0d3d29c`.
This refines the existing inspector and shared bookmarklet/Chrome engine; it
adds no runtime dependency, service, permission, crawler or access workaround.
The short [README](../../README.md) remains short. [Install and use](../content/USAGE.md),
[architectural decisions and bounds](ARCHITECTURE.md), [reproduction results](reproductions.json)
and [executed test output](test-results.txt) are included.

## Reproduced before implementation

The untouched repository was archived before editing. The first realistic
Wikipedia/Reddit matrix reproduced **17 failures in 18 cases**; the quote case
already passed. The final expanded matrix was also replayed against that same
untouched source: **20 failures, 2 passes**. Nous 2.1 passes **22/22**. The second
already-passing case covers transparent inline wrappers, retained as a guard
against regressions when replacing the old global text deduplication.

Fixtures use invented public text with MediaWiki/Vector and modern Reddit DOM
patterns. Requests are intercepted locally. These are independent reproductions
of the reported failure modes, not captures of the user's device or claims of
live production-site certification.

| Confirmed baseline behavior | Nous 2.1 behavior |
| --- | --- |
| Reddit's stale homepage canonical reaches comment records | Validate the declaration against the current post; use matching OG/current URL, retain the rejected declaration and explanation |
| Comment body permalink falls back to the homepage | Resolve the enclosing comment's rendered permalink/timestamp link; label platform-ID fallback unverified |
| Profile navigation/avatar controls become authors | Require supported visible byline fields; reject navigation, avatars and controls |
| Post wrapper, paragraph and span repeat one body | Give fields/text a semantic owner and retain meaningful observations |
| Equal but distinct Wikipedia paragraphs collapse | Preserve separate elements and relationships |
| Mirrored Reddit comments repeat corresponding fields | Merge by supported entity identity and field position; retain duplicate evidence and separate replies |
| Flat replies have the wrong parent or silently lose it | Resolve declared parent identity; report unavailable parents and cyclic declarations |
| Rescan/sibling insertion or sorting renumbers Reddit records | Stable source identities, with explicit ambiguity for duplicate identifiers/replacements |
| Promoted posts and accessibility helpers become primary content | Structural advertisement/interface classification |
| Wikipedia title heading becomes navigation | Preserve primary article headings; distinguish surrounding navigation |
| Wikimedia service host becomes an unrelated dependency | Known platform-host association, medium confidence and no subject attribution |
| A public Analytics article link becomes tracking | Restrict tracker heuristics to supported technical contexts/endpoints |
| Signed AWS/envelope/encoded redirect parameters leak through exports | Shared expanded redaction across every Content format and legacy resource exports |
| Captures prefix/replace source IDs | Preserve source IDs and parent-aware historical revision graphs |
| Import loses observations and attribution evidence | Version 3 codec preserves expanded provenance and reads version 2 |
| Large article stops in the initial synchronous scan | Resume bounded DOM/metadata work, prioritize primary content and use the existing Records setting |
| Main throws during launch because Content markup was missing | Restore its existing button and initialization path |

Inspection also found the existing Base Camp button/settings without its handoff
handlers after integration. The original file/share workflow is restored using
the same sanitized export payload; protocol `nous-basecamp-v1` is unchanged.
The archived main distributions were also out of sync: its 84,501-byte
bookmarklet did not match its readable source, and its Chrome ZIP pinned the
known-working `e8cdb7b` source. All 2.1 distributions are regenerated and checked
against the same final source.
Further regressions cover changing author text/roles, recycled entity IDs, DOM
and imported parent cycles, metadata becoming sensitive, stale private sources,
hash navigation, observer cleanup and lossless nested metadata roundtrips.

## Measurements

Node 24.22.1, Linux Chromium 156.0.8078.79. Large-page measurements use a 390×844
mobile/touch viewport, **4× CPU throttle**, 2 warmups and 5 measured engine scans.
The fixture adds 4,200 paragraphs and their public links. Both versions receive
the same existing Records=12,000 and storage=4,000,000 settings. Node/character
bounds are unchanged. Measurements run serially without the other browser suites.

| Large-page measure | Untouched baseline | 2.1 |
| --- | ---: | ---: |
| Initial scan blocking, median | 383.8 ms | 25.4 ms |
| Full requested pass wall time, median | 383.8 ms, stopped early | 2,402.7 ms, including cooperative yields |
| Maximum slice, median across passes | 383.8 ms synchronous call | 61.9 ms instrumented slice |
| Records available after completion | 2,997 | 8,432 |
| Final added paragraph present | No | Yes |
| Accessible-scope complete | No | Yes |
| Visited elements, final sample | 3,016 | 8,454 |
| Batches, final sample | 1 | 146 |
| Saved records within the same storage setting | 1,942 | 8,432 |
| Serialized collection, UTF-8 bytes | 1,999,760 | 1,741,228 |
| One paragraph edit: settle time | 282.2 ms | 367.2 ms |
| Elements scanned for that edit; ID preserved | 2; yes | 2; yes |

Wall time is higher while 2.1 processes substantially more content and yields.
The 8 ms scheduling target is **not a hard bound**: layout, single bounded metadata
parses and graph publication can exceed it. This run's 61.9 ms largest-slice
median is still material on mobile. Incremental settle time includes the existing
250 ms debounce. These are emulated desktop measurements, not iPhone latency,
heap measurements or a universal performance guarantee.

The same first 500 paragraph text records are selected for export-size comparison.
JSON removes formatting/derivable singleton repetition; text/Markdown share source
contexts; CSV/TSV keep flat provenance and quote only where required.

| Format | Baseline bytes | 2.1 bytes | Reduction | Median export ms, before → after |
| --- | ---: | ---: | ---: | ---: |
| JSON | 601,683 | 391,498 | 34.9% | 28.0 → 73.1 |
| Plain text | 232,264 | 132,262 | 43.1% | 24.0 → 74.0 |
| Markdown | 271,259 | 158,260 | 41.7% | 27.6 → 79.3 |
| CSV | 304,954 | 283,521 | 7.0% | 30.7 → 76.6 |
| TSV | 304,954 | 283,521 | 7.0% | 28.8 → 80.3 |

Serialization is slower in this run with the broader sanitizer and current-source
boundary checks. File size is smaller without discarding the tested provenance.
Singleton observations with extra fields remain intact. Combined duplicate
captures retain differing provenance/fields as per-capture record changes, rather
than losing those differences when retaining one content record.
Collection bytes above are serialized UTF-8 sizes on an ASCII-heavy fixture;
retention still uses conservative UTF-16 accounting, not a heap estimate.

With Content unopened, a separate 1,000-link launch comparison used 5 warmups
and 15 alternating warmed samples, including synchronous layout, without CPU
throttling: **21.2 ms → 21.9 ms**. Its baseline is known-working 2.0 commit
`e8cdb7b`, because current main's missing Content control prevents a valid launch
comparison. The large-page engine comparison uses untouched `0d3d29c` directly.

| Distribution | Baseline bytes | 2.1 bytes |
| --- | ---: | ---: |
| Readable source | 182,759 | 222,427 |
| Bookmarklet, including newline | 173,580 | 211,530 |
| Bookmarklet gzip (size comparison only) | 48,215 | 58,879 |
| Chrome ZIP | 63,541 | 74,393 |

The source-based bookmarklet rows compare the existing line-join workflow
applied to each measured source; they are not measurements of the stale
84,501-byte bookmarklet checked into main. ZIP sizes are the actual archived and
new packages. This distinction matters because the baseline artifacts disagreed.

The implementation is larger; no dependency is hidden in those numbers. The
installable bookmarklet remains the existing line-joined JavaScript workflow.
Its increased length still requires a physical Safari installation check.
Raw measurements: [before](measurements-before.json), [after](measurements-after.json),
[launch](measurements-launch.json). The final source SHA-256 is
`03903a075fe375cd970aed937955391d2bd668a77a61e79095b0aa42d9105c84`.

## Executed verification

**32 JavaScript test invocations passed, one real-install check skipped; five
Python Base Camp tests passed.** Benchmark and baseline reproduction runs are
separate from that count. The [transcript](test-results.txt) lists exact invocations
and output; it does not count a skipped installation as a successful test.

- Accuracy: 22 realistic fixture cases, 37 export/persistence/integrity contracts,
  16 live/lifecycle scenarios, 20 mobile/desktop legacy export/Base Camp checks.
- Existing Content engine: 26 scenarios including rendered hierarchy, privacy,
  metadata, frames/shadow roots, Reddit, dynamic/SPA/lazy media, all five formats,
  captures/import/deduplication/limits and cleanup.
- Content UI: 54 checks for each of source, bookmarklet, preview and Chrome
  bundles at mobile/desktop sizes: search, categories, expansion, exact copied
  envelope, all exports, history/import, limits, filters and cleanup.
- Original scanner fields, URL/order/category/copy values and resource cap match
  the retained baseline. Video/font fixtures still cover hidden/direct/source
  videos, relative/extensionless/signed URLs, manifests, segments, blobs, external
  CSS/import bases, preloads, blocked CSSOM and merged timing observations.
- All three synthetic entry points retain exact video/font row Copy, filters,
  previews, clipboard fallback, export, resize/touch/minimize, settings and close.
- Trace, Sources/restricted previews, Personalize (49 browser scenarios), Reveal
  (72 browser checks), inspection/Back history and extension launcher/generated
  engine fixtures pass. No baseline pixel-comparison claim is made.
- All Content export formats and legacy bulk Copy/JSON/Base Camp files/share
  redact the tested credentials, signatures, nested encodings and session IDs.
  Ordinary encoded URLs/fragments survive; CSV/TSV quoting/formula safety and
  parent references are checked. Individual resource URL Copy remains exact.
- Version 2→3 collection migration, storage reload, repeated import, multi-page
  combination, historical parent versions, extra observations, deep metadata,
  conflict/cycle/invalid-reference rejection and retention warnings pass.
- Mutation/SPA/shadow/frame/media paths, changed author text/identity/roles,
  private boundary changes, background/resume, paused/closed work, timers,
  observers and owned History API restoration are exercised.

`node build.cjs` regenerated all entry points. A syntax guard now checks the
line-joined bookmarklet as well as readable source. The Chrome ZIP was rebuilt
twice with identical bytes/checksum, then independently checked with
`python3 chrome-extension/package.py --check`. Manifest version is **2.1.0**;
permissions remain only `activeTab` and `scripting`.

To reproduce the new checks, run the commands at the top of [TESTING.txt](../../TESTING.txt).
Browser checks use the repository's existing Playwright/Chromium development
tooling, not runtime dependencies. Override `CHROMIUM_PATH` if necessary. Archive
commit `0d3d29c` to a separate directory and set `NOUS_CONTENT_ROOT`/`NOUS_MEASURE_ROOT`
for baseline runs; use `NOUS_REPRO=1` to record expected baseline failures.
The launch benchmark requires `NOUS_BASELINE` pointing to `e8cdb7b`'s source.

## Modified files

| Files | Purpose |
| --- | --- |
| `content/engine.js` | Incremental work, semantic ownership, stable graph, classification, redaction, collection codec, exports, lifecycle |
| `content/adapters/reddit.js` | Canonical/permalink/author/entity/parent evidence and platform hosts |
| `content/ui.js` | Existing Content status, provenance details, saved-selection health and capture timing |
| `Nous_Source.js`, `build.cjs` | Shared generated integration, restored controls/handoff, safe resource exports and bookmarklet syntax guard |
| `Nous_Bookmarklet.txt`, `Nous_Preview.html` | Updated installable and bundled preview |
| `chrome-extension/manifest.json`, `nous.js`, `source.json`, ZIP/checksum | Versioned matching engine and reproducible desktop package |
| `tests/accuracy-*.cjs`, `tests/fixtures/accuracy/*.html` | Reproductions, integrity/live/export regressions and measurements |
| Existing Content, Base Camp, entry-point and Personalize tests | Updated intended version/async/deduplication/integration contracts |
| README, changelog, audit/testing notes, Chrome docs, `docs/content/`, `docs/accuracy/` | Usage, architectural decisions, evidence and limitations |

## Remaining limitations and device work

- **No physical iPhone Safari test of 2.1 was performed.** The user's successful
  2.0 tests are user-supplied evidence. Playwright WebKit's executable is absent
  in this environment, so no WebKit result is claimed. Check actual bookmark
  installation, long-page responsiveness, touch/short landscape, copy/download/
  file import, background/resume, SPA transitions and real Wikipedia/Reddit DOM.
- Actual unpacked Chrome loading is blocked by administrator policy. The check
  reports SKIP without a policy override. On a permitted desktop profile verify
  toolbar/popup/shortcut behavior, activeTab grants and capture/download/import.
- Publicness, authorship, host association and sensitive-value detection remain
  bounded heuristics. Unknown opaque secrets/private interfaces can escape them.
  No resource is attributed to a page subject merely because it loaded.
  Individual resource Copy and raw Sources HTML Copy are exact, potentially
  sensitive inspection controls, explicitly distinguished from sanitized exports.
- Closed roots, inaccessible frames, unloaded/virtualized content, canvas/CSS-only
  text and unobservable root attachment cannot be recovered. Rescan reads current
  accessible state; it does not expand, fetch or crawl. Native layout/parse work
  and publication can exceed a scheduling target. Limits/omissions are explicit.
- Anonymous DOM replacement/reordering lacks reliable public identity; diagnostic
  selectors and disambiguated duplicate IDs are not universal entity identity.
  Record order follows prioritized/incremental observation, not a complete CSS
  visual reading-order model. Unknown-site canonicals remain unverified declarations.
- Storage stays origin-local and readable by website scripts. Cross-origin
  collection transfer is explicit save/import. Version 3 collections need a 2.1
  reader; version 2 is readable, but previously discarded data cannot be restored.
  Authentication redaction can make different resource URLs look identical;
  inspection-scoped IDs preserve their distinction without claiming cross-session
  identity. Imports are validated observations, not signed evidence.

Install this branch's [bookmarklet](../../Nous_Bookmarklet.txt) or
[Chrome ZIP](../../chrome-extension/Nous-Chrome.zip) using the exact steps in
[usage](../content/USAGE.md). Open a page normally, launch Nous, choose Content
and wait for its status; search/filter, expand/copy/export or capture pages you
manually visit. Video and Styles → search `font` keep their full-URL Copy workflow.
