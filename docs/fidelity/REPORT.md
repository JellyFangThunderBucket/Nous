# Capture Fidelity verification

The working implementation is on `codex/capture-fidelity-engine`, based on main `01dad9b`. Architecture, privacy rules and bounds: [ARCHITECTURE.md](ARCHITECTURE.md). Installation and workflow: [USAGE.md](USAGE.md).

66 configured invocations passed or explicitly skipped: **61 pass, 5 skip**. The 11 core scenarios cover version/schema validation, immutable originals, unknown/legacy schema behavior, compiled interpreter failure isolation, native collection round-trip, source-only resource interpretation, stable IDs, rejected imports, cancellation, ZIP path safety, HTML escaping and CSV formulas. Twelve browser scenarios pass through source, bookmarklet, preview and Chrome engine, including offline replay, future metadata interpretation, raw DOM relationships, dynamic content, open shadows, accessible/inaccessible frames, privacy, native source/collection retention, all readable exports, real ZIP CRC/SHA-256 validation, cancellation and Reddit parents/permalinks. Existing regression coverage includes resource/font/media discovery, workbench/status/safety, Content diagnostics/exports/history, Touch/Settings, Trace/Sources/Reveal/Personalize and actual javascript: URL activation.

The four historical frozen-baseline suites skip without their required baselines. Actual unpacked extension installation skips under managed Chromium policy; the Chrome engine and ZIP checks pass. Full output and invocation index: [TEST_RESULTS.txt](TEST_RESULTS.txt), [TEST_RUNS.json](TEST_RUNS.json). Final source-sensitive suites and package checks were rerun after source-declaration/performance refinements. The original scanner block compares byte-identical with the pre-feature source.

| Distribution | Before bytes | After bytes | Change |
| --- | ---: | ---: | ---: |
| Nous_Source.js | 391497 | 436817 | 45320 |
| Nous_Bookmarklet.txt | 376875 | 421102 | 44227 |
| Nous_Preview.html | 784122 | 874095 | 89973 |
| chrome-extension/nous.js | 392148 | 437468 | 45320 |
| chrome-extension/Nous-Chrome.zip | 123775 | 137016 | 13241 |

Exact hashes: [CHECKSUMS.json](CHECKSUMS.json). Bookmarklet URL round-trip, preview payloads, shared Chrome source/hash, deterministic ZIP integrity and checksum are checked by existing packaging/tests.

Controlled Chromium 156 mobile emulation, 390×844, 4× CPU throttling, five warmups and eleven alternating samples: normal launch median **325.4 → 297.4 ms**; rich scan **53.6 → 64.6 ms** with unchanged 1,132 rows / 130 videos. The scan was slower in this run; these desktop timings do not establish mobile performance or a general improvement. No fidelity observer or polling is installed at launch. Capture and interpretation yield in bounded batches; cancellation is tested. [Raw measurements and methodology](MEASUREMENTS.json).

Known limits: physical iPhone Safari/Orion remain unverified for this build; original HTTP response bodies, asset binaries, canvas content, closed shadows and inaccessible frame contents are not archived. No acquired files or verified downloads are claimed. Source capture is an interval on a changing page, not an atomic freeze. Malformed JSON-LD is reported rather than retained with unvalidated credentials. Advanced/unknown structured types are preserved as sanitized data. Import the extracted `captures.json` from ZIP; ZIP import itself is not provided. Storage/record/source limits can truncate or evict data with diagnostics. Interpreter errors and unavailable sources remain visible; replay cannot recover uncaptured information.
