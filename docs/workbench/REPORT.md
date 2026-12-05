# Nous 2.3 — Extraction Workbench delivery

A subsequent [user-reported physical Safari session](../safari/PHYSICAL_VALIDATION.md) passed the listed checks on build 72e9000; CSV/TSV/Markdown/HTML exports and later styling are outside that device evidence.

This records the original 2.3 delivery. The subsequent [bookmarklet URL encoding fix](../bookmarklet/URL_ENCODING.md) updates bookmarklet/preview transport and their hashes while preserving the same engine and Chrome ZIP.

Extract is an integrated, local workbench beside Content. It runs reusable Regex, CSS, path-only JSONPath and native XPath rules against explicit source snapshots; displays selectable values with source/rule provenance; supports inspectable transformation pipelines and native Content collection saves; and exports text, JSON, CSV, TSV, Markdown or static HTML. Source, bookmarklet, preview and Chrome share the implementation. Nothing was merged into the primary branch or released.

This branch builds on cf000ad Content-diagnostics work from PR #14. That PR merged while this task was paused; current main e2ff7f8 has the same file tree as the tested base, so the workbench PR targets main directly. No service, tracking, automatic network capture, extra Chrome permission or companion application is introduced.

## Acceptance and implemented behavior

The exact requested sample returns three HTTP(S) URLs, two GitHub web/API URLs, three domain names and numeric 200. The three URL results are individually selectable and clickable in the actual UI. Copy, search, selection, stage inspection, dedupe/normalization, native saves and exports are exercised through that UI.

Source adapters cover rendered text, filtered live HTML, preselected text, scanner links/resources, structured Content, already exposed embedded JSON, embedded metadata, native saved captures, pasted text and local files. They distinguish DOM snapshots, local inputs and reconstructed records. Timing entries do not imply response-body access. CSS/XPath run against inert snapshots; JSONPath uses pinned JSONPath-Plus 11.3.0 traversal with all script evaluators removed. Rules, stages and imported version-1 configurations contain data only.

Results preserve original values during transformations. Matches in reconstructed historical records retain the original document URL, timestamp, selector, record/parent IDs and source confidence. User-defined match confidence is separate from resource ownership. Deduplication preserves bounded origin evidence. Save/Export stages use intermediate values and require explicit Run; live evaluation does not persist or download.

The existing Content graph, v3 collection persistence/v2 imports, scanner caps, media resolution, Sources, Peek, Reveal, inspection Back history and preferences remain. Opening Extract retains a same-origin Peek frame currently being inspected; it does not discard that source. No new DOM observer or polling loop is added. The source adapter reuses privacy/visibility checks and caches document-level checks only within a yielded batch, refreshing them between batches and independent reads.

## Executed verification

See [actual command output](TEST_RESULTS.txt), [machine-readable run summary](TEST_RUNS.json), [recovery checkpoint](RECOVERY.md), [test reproduction](TESTING.md) and [fixtures](../../tests/fixtures/workbench/README.md). The final source SHA-256 is recorded in that log and [package proof](PACKAGES.json).

- **34 non-benchmark regression scripts, 52 invocations: 47 passed, 5 skipped, 0 failed.**
- New core coverage: **21 scenarios**; actual Extract UI: **25 scenarios in each of source/bookmarklet/preview/Chrome (100 executions)**; real browser safety/fallback: **17 scenarios**.
- Regex syntax/flags, named/numbered groups, exact offsets, zero-width Unicode, multiline data, duplicates, long group selection, malformed JSON/selectors, XPath scalar/attribute outputs, path traversal/slices/unions, script-expression rejection, pipeline ordering and action-stage snapshots passed.
- Real catastrophic regex terminated at the worker deadline while the UI timer continued. Cancel/destroy terminated workers and revoked owned URLs exactly once; abort during DOM preparation also passed. A real worker-src CSP fixture blocked regex without attempting it on the UI thread while bounded DOM/basic JSON/literal fallback remained usable.
- Malicious HTML stayed inert. Every workbench export format passed sensitive-parameter redaction; CSV/TSV formula protection, escaped static HTML, value-only output, signed ordinary URL encoding, all six UI downloads and malformed configuration rejection passed.
- Rule/config import and close/reopen persistence, quota-denied rule retention, native capture round-trip, retained IDs/original values, multiple-origin saved-record attribution and privacy-boundary cache refresh passed.
- Explicit mobile viewport testing covers **390×844 CSS pixels**, dark theme, comfortable density and **844×390** short landscape without horizontal panel overflow. Screenshots were visually reviewed for the editor and collapsed-results layouts. These are Chromium touch/mobile emulation checks, not physical iPhone results.
- Existing Wikipedia/Reddit, dynamic Content/capture diagnostics, five legacy Content/resource export formats, media/font discovery and exact row Copy, original UI/inspection history, settings/touch, Sources, Reveal and Chrome-engine suites passed. Media retains its 30 checks per entry point (120 executions).

The five skips are four unavailable historical source-comparison baselines and the managed browser's explicit administrator ban on loading unpacked extensions. The current pre-feature resource-preservation comparison against cf000ad passed. Launcher API fixtures and exact packaged-engine injection pass; a real toolbar/activeTab installation pass is not claimed, and policy was not bypassed.

## Package cost and build integrity

Two consecutive full packaging commands produced identical hashes for all generated artifacts. ZIP integrity, fixed allowlist, source equality/hash and checksum checks passed. The MIT copyright/license is embedded in the standalone source/bookmarklet and included as a separate notice in Chrome. Normal builds still use Node plus the existing Python ZIP workflow; no package install or remote runtime code is required.

| Artifact | 2.2.1 bytes | 2.3 bytes | Change |
| --- | ---: | ---: | ---: |
| Source | 285,373 | 385,679 | +100,306 (+35.15%) |
| Installable bookmarklet | 272,290 | 370,072 | +97,782 (+35.91%) |
| Bundled HTML preview | 571,353 | 771,355 | +200,002 (+35.00%) |
| Chrome ZIP | 92,531 | 122,253 | +29,722 (+32.12%) |

This is a material size increase for the comprehensive feature. The preview embeds both source and bookmarklet, explaining its larger increase. No compression or host/browser bookmark-size limit is hidden by those byte figures. Exact before/after sizes and repeated-build hashes are in [PACKAGES.json](PACKAGES.json).

## Performance observations

[PERFORMANCE.json](PERFORMANCE.json) records Chromium 156.0.8078.79, 390×844 mobile/touch emulation and **4× CPU throttle**. Unopened launch includes synchronous layout on 1,000 links, with three warmups and seven alternating warmed samples per build. Median launch was **253.2 ms → 248.1 ms** (-5.1 ms, -2.01%). This small warmed synthetic difference is not evidence of a general speedup, a cold-start result or physical Safari performance; host noise and repeat-run variation apply.

Fresh source capture plus worker URL extraction → normalization → dedupe → sort used two warmups/six measured runs:

| Fixture | Snapshot median | Worker/pipeline median | Total median | Retained outcome |
| --- | ---: | ---: | ---: | --- |
| 100 paragraphs / 8,779 characters | 22.2 ms | 36.0 ms | 57.0 ms | 100 values, complete within source |
| 1,200 paragraphs / 107,759 characters | 1,044.3 ms | 87.1 ms | 1,138.4 ms | 400 unique values; explicit result-budget warning |

The median maximum observed 16-ms timer gap was 26.6 ms and 45.0 ms, respectively. These are host observations, not guaranteed frame ceilings. Stage snapshots retain provenance and can serialize to about 4.4 million characters in the larger case; serialization repeats shared metadata, so this is **not a heap measurement**. Memory remains bounded by source, value, result, stage and metadata limits, but an actual mobile heap/profile pass remains outstanding.

## Remaining limitations and device work

- Physical iPhone Safari and Orion/iOS were unavailable. Verify installation of the larger bookmark URL, allowed/blocked Blob Workers under actual page CSP, native XPath/regex flags, touch/frame selection, landscape, file import, clipboard/download, memory pressure and background/resume on devices. Chromium fallback tests cannot prove those behaviors.
- The actual desktop unpacked extension/toolbar grant remains administrator-blocked here. Chrome keeps only activeTab/scripting; no Orion-specific privileged API is assumed. Check Orion's real extension hosting separately.
- Regex requires a terminable worker; restrictive CSP/missing Worker support intentionally disables regex and regex replacement. DOM/basic JSON/literal pipelines degrade locally. Script/filter expressions in JSONPath are deliberately unavailable; native selector/XPath/HTML parser calls are bounded but cannot be interrupted mid-call.
- Available JSON means bodies already exposed as readable DOM JSON or supplied by the user. Nous has no previously intercepted API-body store, original HTTP response archive or remote query service. No response is fetched to make a source appear available.
- Source and result caps can produce incomplete output, even when some deduplicated results look complete; warnings and export completeness preserve that uncertainty. Group/context/summary/origin previews are bounded and explicitly labeled. Captured live HTML is filtered/reconstructed and is not byte-faithful original markup.
- Rule/config/capture storage remains origin-local and readable by that site's scripts. Cross-origin reuse uses explicit export/import. Unsaved sources/results are not persisted. Public rendering, identity and resource ownership cannot be independently proven by matching text.

## Modified files and installation

- **Workbench implementation:** workbench/rules.js, sources.js, compute.js, engine.js, storage.js, export.js, ui.js, panel.html/css; pinned vendor, update notes/script and versioned schema.
- **Existing integration:** Nous_Source.js, content/engine.js privacy helpers, content/ui.js transitions, build.cjs and Chrome build/package allowlists/manifest. Resource/media discovery code is preserved.
- **Distributions:** Nous_Bookmarklet.txt, Nous_Preview.html, Chrome engine/source hash, ZIP/checksum and license notice.
- **Verification:** three new regression scripts plus benchmark, local fixtures and narrow existing test-harness/version updates. Examples, README, usage/changelog, Chrome notes and this report document the feature and limits.

For exact installation/update steps use [the installation guide](../content/USAGE.md#install-or-update). Then **Extract → choose source/preset → Run → inspect/select → Copy, Save selected or Export selected**. Import reusable examples from [rules-and-pipelines.json](../../examples/workbench/rules-and-pipelines.json); [workbench usage](USAGE.md) documents every source, method, stage and boundary. Feature architecture and decisions are in [ARCHITECTURE.md](ARCHITECTURE.md).
