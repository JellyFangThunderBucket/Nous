# Nous 2.2 — Media resolution

Implementation and validation recorded 2026-11-30 against pre-media main
`e5408b4` (the existing scanner and the completed companion removal).

The working distributions are the [bookmarklet](../../Nous_Bookmarklet.txt),
[HTML preview](../../Nous_Preview.html) and [Chrome ZIP](../../chrome-extension/Nous-Chrome.zip).
Use the [installation/update instructions](../content/USAGE.md#install-or-update)
and [media guide](USAGE.md). No extra application, tab, service, permission or
runtime dependency is required.

## Implemented behavior

Video discovery reuses the existing scanner, URL identity, search, resource cap,
copy behavior, attribution and Peek history. It reads direct video/source tags,
hidden/deferred declarations, JSON and inert JavaScript string literals, bounded
own player-configuration data properties, Open Graph/Schema.org metadata,
accessible embedded players, open shadow roots, base64 declarations and recorded
resource timing. Getters and extracted scripts are never executed. Player
addresses, direct candidates, manifests, supporting segments and session-local
URLs are labeled separately; timing and a filename do not establish playback.

Existing Peek now offers explicit native Preview/metadata inspection, selected
manifest inspection, Sources and sanitized Copy details. Native metadata and
playing/error events distinguish observed decoding/playback from declarations.
Selection alone creates no player and requests no media. MP4, WebM and MOV use
the browser's decoder; other existing video formats remain candidates subject
to native support. Exact original resolved URL Copy/Open remain available under
the existing scheme rules. Data/blob rows stay inspectable/copyable; Open is
limited to HTTP(S), as before.

HLS inspection resolves variants, qualities, codecs, rendition groups/languages,
audio/subtitle/closed-caption declarations, duration, live/end state, segment and
initialization URLs/ranges, media sequence and encryption declarations. DASH
inspection resolves hierarchical BaseURL/xml:base, inherited representation
metadata, periods, templates, bounded timelines/number substitutions, segment
lists, byte ranges, single-file representations and protection declarations.
Only the selected manifest is read. Child playlists, tracks, segments, keys and
licenses are not fetched for inspection. Exact declared URLs associate existing
segment rows with manifests, including extensionless fragments; path similarity
alone never establishes this relationship.

Readable ordinary Blob URLs get a bounded local inspection before Preview;
exposed MediaSource streams stay attached to their original page player. Failed
reads remain uncertain instead of being called MediaSource. Data URLs decode
base64 or percent-encoded bytes within a 2 MiB limit. Only inspector-owned data
preview object URLs are revoked. Manifest declarations are rendered as inert
text in the existing Sources view; normal Sources reopening restores page HTML.

All structured/shared export paths use the existing privacy policy. Inline
media bytes and browser-local identifiers are redacted, including nested new
metadata. Key URIs are omitted from the structured inspection summary. Exact
row URL Copy and raw Sources Copy intentionally remain unsanitized inspection
controls. The app version is 2.2/Chrome 2.2.0; the `nous-records-v2.1` schema,
collection version 3 and version 2 import compatibility are unchanged.

## Architecture and changed files

| Files | Responsibility |
| --- | --- |
| `media/resolver.js` | Classification, safe URL/literal handling, bounded read/decode, native capability checks and HLS/DASH parsers. No runtime globals are exported. |
| `media/ui.js` | Existing Peek integration, explicit controls, lazy reference rows, Sources handoff, request/event cleanup and owned object URL lifecycle. |
| `Nous_Source.js` | Scanner observations/budgets, accessible frame/root traversal, source view context and media delegation; readable modules are embedded by the existing build. |
| `content/engine.js` | Shared sanitization for inline/local media, classification of those resources and app version identifiers. Existing identity and collection algorithms remain intact. |
| `build.cjs`, Chrome manifest and generated distributions | Synchronize media modules with the existing packaging workflow; permissions remain `activeTab` and `scripting`. |
| `tests/media-resolution-*.cjs`, `tests/fixtures/media/` | Real generated clips/clear streams, declaration/error fixtures, four-entry-point regressions and the comparison benchmark. Existing tests change only version expectations, media classifications and the isolated Trace delegation spy. |
| README, usage, audit, changelog and this directory | Current behavior, install/use links, executed evidence and limitations; prior reports remain historical. |

The implementation uses native playback rather than shipping an adaptive player.
MSE support alone is insufficient to play an MPD. Manifests expose actionable
declarations even where native playback is unavailable. No fetch interception,
URL-registry monkeypatch, asset downloader or new persistent cache is introduced.

## Executed validation

[Full command output](TEST_RESULTS.txt), [machine-readable results/package hashes](RESULTS.json)
and [unaltered benchmark output](BENCHMARK.json) accompany this report.

All 30 non-benchmark regression scripts were invoked through 42 runs:
**37 passed, 5 explicitly skipped, 0 failed**. This includes:

- 30 media cases in each of source, bookmarklet, preview and Chrome engine
  (**120 case executions**), at 390×844 mobile/touch emulation.
- Actual native MP4, WebM, MOV and clear HLS metadata/playback in Chromium;
  paused/no-autoplay checks, DASH capability gating and clear single-file Peek.
- Every discovery scenario, relative/escaped/signed URL identity, duplicate
  provenance, hidden/source/deferred content, extensionless MIME, exact segment
  associations, Blob/MSE/revocation, data bounds and exact raw Copy.
- HLS variants/tracks/encryption, DASH inheritance/templates/timelines/ranges,
  malformed/DTD/large/live manifests, CORS, expired HTTP 403, blocked frames,
  unsupported codecs and streaming-body cancellation. Negative assertions cover
  discovery requests, extracted-code/getter execution and key/license reads.
- New inline/blob metadata redaction through all five export formats, existing
  legacy resource redaction, raw Sources Copy/reset and sanitized Copy details.
- Existing Content engine/UI in all four entry points, Wikipedia/Reddit accuracy,
  incremental discovery/observer cleanup, stable relationships/IDs, persistence,
  capture/import/export/limits, settings, fonts, Trace, Sources, Reveal, resource
  history and baseline resource URL/order/category/Copy/cap preservation.
- Two consecutive complete builds with identical source, bookmarklet, preview,
  Chrome engine/source metadata and ZIP hashes; ZIP integrity/checksum/exact-source
  verification and extension permission/launcher checks.

The five skips are the four optional preservation comparisons requiring old
1.3/1.4/1.5 source files, and actual unpacked extension installation: managed
Chromium reports that it is disabled by the administrator. No policy override
was attempted. The current pre-media resource-preservation comparison **did run
and pass**. Packaged engine fixtures and mocked launcher checks do not establish
the real toolbar grant, popup/shortcut lifecycle or desktop installation.

Reproduce media checks using the existing installed Playwright/Chromium test
tooling (development only):

```sh
node build.cjs
python3 chrome-extension/package.py
python3 chrome-extension/package.py --check
node tests/media-resolution-browser.cjs
NOUS_ENTRY=bookmarklet node tests/media-resolution-browser.cjs
NOUS_ENTRY=preview node tests/media-resolution-browser.cjs
NOUS_ENTRY=chrome node tests/media-resolution-browser.cjs
NOUS_BASELINE_ROOT=/path/to/e5408b4 node tests/media-resolution-benchmark.cjs
```

All remaining regression commands and their actual output are in the transcript.
The owned, one-second 96×64 mint clips and clear HLS/TS/DASH/M4S assets were
generated with FFmpeg; building/running Nous requires no FFmpeg or codec library.
Intentionally encrypted/error declarations do not imply successful protected
playback. Real account data, external players or DRM services were not used.

## Package costs

Exact uncompressed bytes, compared with the archived baseline:

| Artifact | Before | After | Change |
| --- | ---: | ---: | ---: |
| Readable source | 221,112 | 268,463 | +47,351 (+21.41%) |
| Bookmarklet | 210,269 | 255,694 | +45,425 (+21.60%) |
| HTML preview | 444,353 | 537,732 | +93,379 (+21.01%) |
| Chrome engine | 221,763 | 269,114 | +47,351 (+21.35%) |
| Chrome ZIP | 74,027 | 88,073 | +14,046 (+18.97%) |

The bookmarklet gzip comparison is 58,511 → 72,393 bytes. The preview carries
both the launch payload and bookmarklet text, so it repeats generated code as
before. New parsers, read bounds, lifecycle handling and fixtures increase the
repository and bundle size; no unchanged-weight claim is made. Fixtures/reports
are excluded from the ZIP. The benchmark sampled the ZIP before its final
documentation-only README refresh (88,068 bytes); the table and RESULTS.json
record the final 88,073-byte package.

Final source SHA-256:
`4b153dff977c7eb460ede38fe466ce2ef72a849d2c3fe9c1d9dae91f5b7a00d6`.

## Performance and bounds

Node 24.22.1, Chromium 156.0.8078.79, headless 390×844 mobile/touch emulation,
4× CPU throttle. Launch/scan used 5 warmups and 11 alternating measured samples;
launch includes synchronous layout with Content unopened and 1,000 links. The
richer scan adds 100 deferred videos and 30 JSON player configurations. The
parser used 2 warmups/7 samples of a 2,000-segment HLS document. No media assets
were fetched by this benchmark.

| Measurement | Before median | After median |
| --- | ---: | ---: |
| Warm launch and layout | 108.4 ms | 102.9 ms |
| Rich resource scan | 31.2 ms | 35.6 ms |
| HLS parse/resolve | unavailable | 42.4 ms elapsed, including async yields |
| Rich-scan rows / videos | 1,132 / 130 | 1,132 / 130 |

The richer scan costs +4.4 ms (+14.1%) in this fixture. The lower launch median
is a noisy warm-run observation, not evidence of a general speed improvement.
These are neither cold startup nor physical iPhone, heap, energy or decoder
memory measurements. Existing scanner passes still include synchronous DOM/CSS
work; native XML parsing and bounded individual decode operations are synchronous.
No universal frame-time or memory guarantee is claimed.

Enhanced discovery shares limits across frames/roots: 15,000 elements, 20 frames
at two levels, 32 open roots, 1M characters per configuration/2M per pass, eight
inline entries/2.8M encoded characters. The original 2,500-row cap remains.
Selected HTTP manifest reads stop at 512 KiB/12 seconds. Parsing bounds are 256
reference rows, 10,000 HLS lines, 5,000 XML elements and 128 representations.
Long loops/decode copies yield; declarations render in batches of 32. The large
HLS fixture retains 256 reference rows while recording 2,000 declared segments
and reporting partial coverage. Reads abort on replacement/close/background;
stale callbacks cannot overwrite the next selection.

## Remaining limitations and device checks

- Physical iPhone Safari is unverified for this version. Check installation at
  the new bookmarklet length, native HLS/MOV codecs, playsinline controls,
  clipboard/download behavior, Blob range reads, cancellation and memory on a
  real device. No WebKit test binary was available in this environment.
- Chromium advertised and played clear HLS; it did not advertise native DASH.
  DASH parsing and clear single-file playback were tested, adaptive DASH
  playback was not. There is no bundled MSE player or TS transmuxer. A page's
  MediaSource buffers cannot be cloned/reattached safely and are left alone.
- Native format hints do not guarantee codecs, CORS/media access, authentication,
  URL lifetime or successful playback. Native buffering after explicit actions
  is browser-controlled and is outside the JavaScript read/decode bounds.
- Cross-origin frames, closed roots, private/session regions, inaccessible code
  closures, unloaded content and access restrictions remain inaccessible. Own
  configuration sampling is deliberately conservative; it is not arbitrary
  JavaScript execution or complete reverse engineering of every player.
- Parsers inspect bounded declarations rather than fully implementing every
  HLS/DASH extension. Only the first BaseURL at each DASH hierarchy level is
  resolved, with an explicit warning. Open-ended live timelines and oversized
  inputs are sampled/rejected; opaque data/blob manifests cannot resolve relative
  references. Segment byte-range declarations are exposed, not reconstructed.
- Exact query/encoding/fragment identity is retained. Manifest-relative resolution
  follows standard URL rules and does not copy a parent's authentication query
  onto children. Ownership, expiry and opaque secrets cannot be inferred reliably;
  sanitized signed URLs may no longer play. Raw Sources/URL copies need review
  before sharing, as in earlier versions.

No access control, authentication, DRM, browser policy or CORS restriction is
bypassed. Historical reports document earlier behavior and measurements only.
