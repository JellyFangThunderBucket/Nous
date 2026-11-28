# Nous 2.0 — implementation and verification

Implemented against pre-upgrade main commit `c1d8903` on November 28, 2026.
Nous remains the existing standalone inspector, with a separate content engine
inside the same interface and deployment workflow. This branch does not publish
a release/tag or claim physical iPhone validation.

## Delivered behavior

Content adds structured rendered text and discussion records, declared metadata,
semantic parent/child links, source selectors/URLs, attribution explanations,
search/filter/expand/copy controls, live incremental discovery, manual Rescan,
explicit captures and five export formats. The generic engine works without an
adapter; Reddit adds visible public post/comment/community/author/score/profile
recognition. Accessible open Shadow DOM and same-origin frames retain context.

Resource attribution distinguishes explicit content references, website/interface
references, technical dependencies, analytics, session-shaped infrastructure,
timing-only background observations and unknown ownership. No resource is assigned
to a page subject or person. The original scanner's selection, values, order and
2,500-result cap are preserved; single-row video/font Copy remains exact.

Content activates on demand. It does not fetch, crawl, force loading, play media,
execute embedded configuration or cross browser security boundaries. Existing
explicit Open, Peek and Reveal actions retain their original behavior. See
[implementation decisions, schema and bounds](ARCHITECTURE.md) and
[installation and usage](USAGE.md).

## Executed checks

Environment: Node.js **24.22.1**, headless Chromium **156.0.8078.79** on Linux.
Browser suites use the repository's existing Playwright development tooling;
none of it is shipped with Nous. Fixtures run locally or through explicitly
intercepted synthetic URLs, including Reddit. No live Reddit API, private account
or arbitrary production website was used to certify the adapter.

| Check | Result and actual coverage |
| --- | --- |
| `tests/content.cjs` | PASS: module/bundle contract, ordinary versus sensitive URLs, nested/encoded redirect and JSON parameters, credentials/Bearer/JWT patterns, five export contracts, category/technical selection, CSV/TSV quoting and formula prefixes, imports/limits/storage errors |
| `tests/content-engine-browser.cjs` | **26 scenarios PASS**: rendered/private/hidden extraction and dynamic privacy-marker exclusion, metadata/malformed JSON-LD, semantic hierarchy/deduplication, captions, unloaded/lazy media without new requests, visible/zero-size/hidden/inaccessible frames, incremental frame text/title/removal, open/closed shadow roots, generic and Reddit reply graphs, dynamic insertion/removal, SPA, pause/rescan/destroy, resource attribution, five exports, history/reload/cross-origin file transfer/deduplication/limits, private-page refusal and large-document cap |
| `tests/content-ui-browser.cjs` | **54 checks per entry point, 216 total PASS**: source, bookmarklet, preview payload and Chrome bundle at 390×844 light, 320×640 dark and 1440×900 light; lazy activation, search/categories, record/category Copy, live stable expansion, observer reuse, all five downloads/redaction, captures/collection import/clear/limits, Rescan, resource-filter/settings restoration, Escape and cleanup |
| `tests/content-preservation.cjs` | PASS against `c1d8903`: original resource type/label/value/source/URL/order and caps at 1,000/2,600 links; added provenance and null subject |
| Existing Node/synthetic checks | **17 invocations PASS**: core, discovery, media/fonts, settings/touch, inspection history, 25 refinement checks, Personalize, Reveal, Content, Chrome contracts, entrypoints ×3, Trace ×3 (32 checks each), and the content preservation comparison |
| Existing rendered browser checks | PASS: Trace at 320/390 widths, Sources/raw Copy and normal/restricted/stale/oversize Peek fixtures, **47 Personalize scenarios**, **72 Reveal checks** at 390/320/280 widths. Baseline screenshot comparison count is **zero**; these are regression interactions, not a claim of unchanged pixels. |
| Desktop generated engine/launcher | PASS: full signed Video and font URL Copy, manifests, Reveal, Sources, Peek/live inspection/Back, sanitized JSON, preferences, toggle/bookmarklet interoperability, concrete initialization failures, no automatic discovery asset requests, untouched second tab and mocked protected-page/retry launcher |
| Build/packaging | PASS: source/bookmarklet/preview syntax and exact payload equality; Chrome embedded source equality/SHA-256, permissions/assets/launcher contracts; two byte-identical ZIP builds, archive integrity, checksum and stale-package check |
| Actual unpacked Chrome install | **SKIP**: managed Chromium returns “Loading of unpacked extensions is disabled by the administrator.” No override attempted. |
| Physical iPhone Safari | **NOT RUN** |

[Recorded console results](test-results.txt) preserve the executed suite outcomes.
No automated failure remains in the included final checks. The historical
whole-UI preservation suites require their own older release baselines and were
not used to claim 2.0 byte/pixel parity. Timestamp-aware export comparisons and
semantic tab selection replace assumptions invalidated by the requested new tab
and per-record capture timestamps.

### Local fixtures

- `tests/fixtures/content/article.html`: article/metadata/canonical links, repeated
  text/resources, captions, preformatted text, hidden/private/editable regions,
  advertisements, lazy images, frames and a fixture-generated background chat
  request containing fake sensitive parameters.
- `discussion.html`: generic nested comments, authors, times, permalinks and a
  hidden reply.
- `dynamic.html`: asynchronous insertion, text changes, open Shadow DOM and SPA
  navigation driven by tests.
- `frame.html`: accessible public embedded document, including dynamic title/text
  and removal checks.
- `reddit.html`: intercepted Reddit markup, modern post/comments, scores, visible
  author/community/profile data, nested replies, hidden content, private chat,
  open and closed shadow roots.

The page fixture itself may load assets or issue its own background request;
request-count assertions start after the fixture loads and establish that Nous
extraction did not initiate additional discovery traffic. The tests do not claim
that websites stop making their own requests.

## Reproduce

Build artifacts require only the existing Node.js/Python standard-library tools:

```sh
node build.cjs
python3 chrome-extension/package.py
python3 chrome-extension/package.py --check
node tests/core.cjs
node tests/content.cjs
node tests/content-engine-browser.cjs
node tests/content-ui-browser.cjs
NOUS_ENTRY=bookmarklet node tests/content-ui-browser.cjs
NOUS_ENTRY=preview node tests/content-ui-browser.cjs
NOUS_ENTRY=chrome node tests/content-ui-browser.cjs
```

Browser tests expect Playwright and `/usr/bin/chromium`; set `CHROMIUM_PATH` when
using an existing browser elsewhere. These are test prerequisites only. Run
ordinary regression scripts as listed in [TESTING.txt](../../TESTING.txt), plus:

```sh
node tests/trace-browser.cjs
node tests/sources-preview-browser.cjs
node tests/personalize-browser.cjs
node tests/reveal-browser.cjs
node tests/chrome-extension.cjs
node tests/chrome-extension-browser.cjs
node tests/chrome-extension-install.cjs
```

To reproduce the pre-upgrade comparison and controlled benchmark:

```sh
git show c1d8903:Nous_Source.js > /tmp/nous-pre-2.0.js
NOUS_BASELINE=/tmp/nous-pre-2.0.js node tests/content-preservation.cjs
NOUS_BASELINE=/tmp/nous-pre-2.0.js node tests/content-benchmark.cjs
```

The comparison explicitly skips without a baseline. Do not substitute this
baseline into older suites that require a different frozen UI/scanner version.

## Performance evidence

Exact recorded values and method are in [measurements.json](measurements.json).
The benchmark uses desktop Chromium at a mobile-sized viewport, five warmups and
15 alternating warmed launch samples on 1,000 links, including synchronous layout
with Content unopened. Extraction uses five warmups and nine samples; five live
updates measure debounce-plus-settle latency and visited nodes. These are **not**
first-load, Safari/iPhone, heap-memory or production-site measurements. Small
launch-time differences are ordinary run variation, not proof of a speedup.

The engine caches failed container permalink lookups as well as successful ones,
reuses document/shadow observers during incremental extraction, stops at record
limits, reserves metadata first and removes stale frame contexts. Large-document
results are deliberately truncated and labeled. A limit remains flagged across
incremental updates until a full Rescan reassesses completeness. Opening Content
has a real extraction cost, and this upgrade increases distribution size; it is
not a claim of identical package size or memory use.

| Size | Pre-upgrade | 2.0 |
| --- | ---: | ---: |
| Readable source | 102,764 bytes | 182,366 bytes |
| Bookmarklet file (including newline) | 96,581 bytes | 173,199 bytes |
| Bookmarklet gzip | 27,079 bytes | 48,156 bytes |

Warmed launch median: **21.7 ms → 21.8 ms**. Full extraction: **14.9 ms** for 1,000 paragraphs (1004 records); **50.0 ms** for 5,000 paragraphs, stopping at 3,000 records after visiting 3,002 elements. The incremental update visited **1 element**, with **282.5 ms** median settle time including the intentional debounce.

Chrome ZIP: **63,541 bytes**, identical across two builds; its checksum and the tested source hash are recorded in the measurements file. The 2.0 raw bookmarklet grows by 76,618 bytes.


## Modified files

| Area | Files |
| --- | --- |
| Shared engine/UI | `Nous_Source.js`; new `content/engine.js`, `content/adapters/reddit.js`, `content/ui.js`, `content/panel.html`, `content/panel.css` |
| Shared packaging | `build.cjs`, generated `Nous_Bookmarklet.txt`, `Nous_Preview.html` |
| Chrome distribution | `chrome-extension/manifest.json`, `nous.js`, `source.json`, `Nous-Chrome.zip`, checksum, `README.md`, `TESTING.md` |
| New verification | `tests/content.cjs`, `content-engine-browser.cjs`, `content-ui-browser.cjs`, `content-preservation.cjs`, `content-benchmark.cjs`, five local content fixtures |
| Existing test integration | `tests/core.cjs`, `entrypoints.cjs`, `settings-touch.cjs`, `trace-browser.cjs`, `personalize-browser.cjs` |
| Documentation | Two-sentence root README, `CHANGELOG.md`, `AUDIT.md`, `TESTING.txt`, this report, usage/architecture, measurements and console results under `docs/content/` |

Historical release snapshots, brand assets, launch permissions and the original
five-entry resource Back history are retained. Content capture history is separate.

## Known limitations and unresolved device work

- Publicness and authorship cannot be proven from a DOM. Private/session guards,
  platform selectors, attribution and redaction are conservative heuristics.
  Opaque secrets or unfamiliar private interfaces may be undetectable; harmless
  values with authentication-shaped names can be redacted. Imports are unsigned,
  unverified observations. Review material before sharing.
- **Individual resource URL Copy and raw Sources HTML Copy are exact and can
  contain sensitive values.** Sanitized Content/collection/bulk exports are the
  preservation path. Redacting authentication on a signed URL may make it unusable.
- Captures are origin-local and readable by that website's scripts. Cross-origin
  accumulation requires explicit collection file save/import. No privileged
  extension/global service store, crawler or automatic profile inspection exists.
- Closed shadow roots, inaccessible frames, canvas/CSS-only text, virtualized or
  unloaded content and unrecognized private regions cannot be fully inspected.
  An open root attached without an observable mutation may require Rescan. SPA
  integrations that replace the observed History API wrapper may also require it.
  Generic selectors and Reddit markup can change; no live-site compatibility
  certification is claimed.
- Content needs a rendered accessible document. Inert Peek HTML fallback does not
  qualify. Selectors are diagnostic and may be truncated/nonunique. Browser timing
  is incomplete and does not prove rendering or resource ownership. Technical
  rows use the original resource snapshot until an explicit Rescan refreshes it.
- Caps, category selection and capture eviction/trimming can omit records or
  parents; warnings/omission counts are retained where observed. Tests establish
  bounded work on fixtures, not completeness or speed on every large site.
- A physical iPhone must still check bookmark URL length/installation, launch and
  long-page responsiveness, actual touch/short-landscape layout, clipboard
  fallback, downloads/file import, background/resume, SPA/media behavior and real
  Safari CSP/frame/CSSOM/content-blocker restrictions. HLS/DASH/codecs and session
  blob playback retain the existing need for an explicit device/player check.
- Real unpacked extension installation, activeTab permission lifecycle, toolbar
  popup and shortcut behavior on desktop Chrome/Windows/macOS remain unverified
  because administrator policy blocks installation in the available browser.

[Exact installation and usage instructions](USAGE.md) are part of this delivery.
