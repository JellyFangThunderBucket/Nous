# Elements verification and delivery (initial build)

This report records the initial `08db66a` verification. For the current compact interface, screenshots and builds, see [COMPACT.md](COMPACT.md). Capture Fidelity PR #21 has since merged.

The prior Capture Fidelity Engine is completed on `codex/capture-fidelity-engine` in [PR #21](https://github.com/JellyFangThunderBucket/Nous/pull/21). This follow-up lives on `codex/elements-inspector`, based on its verified `52c6fdc` checkpoint. Neither branch was merged and no release was published. The Elements branch contains both upgrades.

Eruda's Elements control/detail/util source and MIT license were inspected at `0c55928fec802fb2102934c4b5928686178b467b`. Nous adapts its node-label/composed-parent approach to the existing single Shadow host and local engine; it bundles no Eruda console, Luna runtime or additional dependency. [Architecture and source attribution](ARCHITECTURE.md), [installation and usage](USAGE.md).

The new tab provides expandable/paged nodes, progressive subtree expansion, selection/breadcrumbs, page picking, CSS/text finding, sanitized attributes, redacted HTML/locator copying, highlights and common computed styles. It traverses accessible same-origin frames/open shadows and preserved capture trees. Existing Sources, Content, Extract, resources, Peek, Reveal, settings and history remain available. The normal scanner block compares byte-identical with the Capture Fidelity checkpoint.

**71 configured invocations: 66 passed, 5 explicitly skipped.** Nine Elements core scenarios cover saved structure/relationships, typed virtual controls vs DOM named properties, escaped copied attributes, unsupported schemas, destruction, empty/inaccessible selections, explicit partial searches and retained licenses. Thirty-four browser checks pass per source/bookmarklet/preview/Chrome-engine entry in 390px light and 320px dark touch/mobile emulation. These include no automatic requests, privacy rechecks, stable selection, inspection/Back document changes without stale search results, frame/shadow boundaries, saved trees, picking/cancellation, tab switching, large sibling paging, search limits, stable toolbar tap positions, cancellation of in-flight expansion, minimize suspension and zero owned observers after Close/repeated invocation.

The broader run covers Content diagnostics/attribution/relationships, collection persistence/imports, all readable export/redaction formats and ZIP integrity, media/font/pre-play discovery, workbench engines/pipelines/safety/CSP/status handling, Trace, Sources/Peek, Reveal, Personalize and real `javascript:` URL activation. Elements/core/distribution-sensitive checks were rerun after final expansion/search/layout refinements. A regression fixture that assumed the first tab meant All now selects All explicitly; preference fixtures include the new optional Elements setting.

The five skips are four historical frozen-baseline comparisons whose required historical baselines were not provided, plus actual unpacked extension installation blocked by managed Chromium policy. The Chrome engine is exercised; no browser policy was bypassed. [Invocation index](TEST_RUNS.json), [complete final run output](TEST_RESULTS.txt), [checksums](CHECKSUMS.json).

| Distribution | Before bytes | After bytes | Change |
| --- | ---: | ---: | ---: |
| Nous_Source.js | 436817 | 471467 | +34650 |
| Nous_Bookmarklet.txt | 421102 | 455026 | +33924 |
| Nous_Preview.html | 874095 | 943191 | +69096 |
| chrome-extension/nous.js | 437468 | 472118 | +34650 |
| chrome-extension/Nous-Chrome.zip | 137016 | 146824 | +9808 |

The Chrome ZIP increase over Capture Fidelity is **9,808 bytes (7.16%)**. Packaging checks verify source/preview/bookmarklet parity, URI round-trip, generated engine hash, deterministic ZIP/checksum, CRCs, full Eruda permission notice and unchanged `activeTab` / `scripting` permissions. Historical releases remain unchanged.

Controlled Chromium 156, 390×844 touch/mobile emulation, 4× CPU throttle: launch median **467.7 → 455.9 ms**, rich scan **112.8 → 111.2 ms**, unchanged 1,132 rows / 130 videos. Five warmups and eleven alternating samples; no speed improvement is claimed from these timings, including variation in the byte-identical scanner.

On a 3,000-paragraph document with nested elements (over 12,000 DOM nodes), two warmups and five measured passes: Elements open **72.7 ms**, CSS selection of paragraph 2,600 **125.7 ms**, redacted copy **9.8 ms**, bounded text search **1604.1 ms** median. Text search yields in batches and reports its 10,000-node limit; its results are explicitly partial. These are warmed desktop-emulation observations, not physical Safari, cold startup, a heap measurement or a 60fps guarantee. [Raw measurements and methodology](MEASUREMENTS.json).

Reproduce the measurements:

```sh
NOUS_BASELINE_ROOT=/path/to/52c6fdc-checkout node tests/media-resolution-benchmark.cjs
node tests/elements-benchmark.cjs
```

Screenshots from the final source checks: [390px light](screenshots/mobile-light.png), [320px dark](screenshots/mobile-dark.png). All fixture data is synthetic.

Modified source groups: `elements/` contains the model/controller/panel/style/license; `Nous_Source.js`, `content/engine.js`, `content/ui.js`, `content/panel.html`, `fidelity/ui.js` and `workbench/ui.js` integrate the existing lifecycle, locators, saved captures and settings; `build.cjs` and third-party notices package the modules; bookmarklet/preview/Chrome artifacts are regenerated; new Elements tests/fixture/benchmark and existing fixture updates supply regression coverage; README, changelog, TESTING and these notes document delivery.

Known limitations: this is a read-only Elements inspector, not Eruda's full editing/console/devtools backend. It cannot cross closed roots, cross-origin/inaccessible frames or browser access restrictions. Text search is bounded; CSS searches cover accessible loaded scopes, not unopened opaque roots. Tree/search/expansion/copy limits are explicit; use narrower searches and progressive expansion on large pages. Copied markup is a bounded, sanitized reconstruction, omitting private/editable/executable text and active/session sources, not original response bytes or a complete archive. Saved trees cannot provide current layout or pick the original page. No asset acquisition, script execution, mutation of inspected nodes or new browser permissions is introduced. Picking intercepts the selection click; earlier gesture listeners may already have observed the gesture.

**Physical iPhone Safari and Orion remain unverified for this build.** Earlier user validation applies to build `72e9000` only. Device checks still needed: complete saved-bookmark installation of the larger URI, tab/picker/tree touch behavior, scrolling/keyboard/zoom/highlight alignment, live/minimize/Close cleanup and saved-source copying. Managed unpacked Chrome installation also remains unverified here; its archive/engine checks pass.
