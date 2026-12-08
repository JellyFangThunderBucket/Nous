# Compact Elements layout

This presentation-only follow-up to `08db66a` follows the user's Eruda reference: one flat icon toolbar, closer rows/indentation, wrapping HTML-style attributes and a single compact breadcrumb strip. Nous's existing light/dark palettes and the rest of its interface are unchanged. No extraction, capture, privacy, storage, export, resource-discovery or model logic changed; the runtime outside the Elements module/style/panel blocks compares byte-identical with the baseline.

Toolbar: Pick, Refresh, Find, Copy redacted HTML, Highlight, Inspect and Options. Find reveals the existing CSS/text search controls. Inspect reveals attributes, Copy locator and computed styles. Options contains Live page, progressive subtree expansion/Collapse, text nodes, live updates and inspection status. Selecting a tree row keeps the tree visible instead of automatically opening details. Errors/warnings still appear automatically. Source URLs remain in the existing page context and document badge title; saved sources are labelled Saved DOM.

The tree uses actual HTML-style attribute labels, shorter breadcrumbs, 10px indentation, 22px single-line rows and wrapped values. Text sizing is fixed inside the pane to prevent mobile text enlargement from oversized rows. No captured markup is inserted as executable HTML; values use textContent. Existing read-only limits, private-data filtering and original source/copy data remain intact.

| Controlled viewport | Tree height before | Tree height after | Single-line row before/after |
| --- | ---: | ---: | --- |
| 320×844 | 107px | 283px | 30px → 22px |
| 390×844, light/dark | 145px | 283px | 30px → 22px |

The toolbar now occupies 36px; the prior controls/status region occupied 146px at 390px and 184px at 320px. Long attributes wrap without horizontal tree overflow in the fixtures. Short landscape keeps breadcrumbs within the pane; the options menu scrolls within available height. Measurements are controlled Chromium geometry, not physical iPhone timings or a frame-rate benchmark. [Raw layout measurements](COMPACT_LAYOUT.json).

[Before](screenshots/compact-before.png) · [Compact light](screenshots/compact-light.png) · [Compact dark](screenshots/compact-dark.png) · [320px](screenshots/compact-narrow.png) · [Short landscape](screenshots/compact-landscape.png).

Verification: **36 Elements browser checks pass in each of source, bookmarklet, preview and Chrome-engine builds** (144 browser-case executions). Nine model/license scenarios, existing core scanner/layout/preview checks, Settings/Touch, all three entrypoints, real javascript: URL activation (11 checks), Chrome-engine resource/copy/Peek/history/export integration and package verification pass. The 844×390 check also exercises menu scrolling/Escape, optional status, details/computed styles and highlighting. Tests cover wrapped metadata and malicious attribute text without execution or discovery requests. [Exact executed output](COMPACT_TEST_RESULTS.txt). The initial full regression evidence remains in [REPORT.md](REPORT.md); it was not unnecessarily repeated for this UI-only change.

| Distribution | Before bytes | After bytes | Change |
| --- | ---: | ---: | ---: |
| Nous_Source.js | 471467 | 476928 | +5461 |
| Nous_Bookmarklet.txt | 455026 | 460381 | +5355 |
| Nous_Preview.html | 943191 | 954188 | +10997 |
| chrome-extension/nous.js | 472118 | 477579 | +5461 |
| chrome-extension/Nous-Chrome.zip | 146824 | 147994 | +1170 |

The Chrome ZIP increases by 1,170 bytes (0.80%) over the initial Elements build. Bookmarklet, both preview payloads and Chrome engine/archive are regenerated; source identity, ZIP CRCs/deterministic checksum, unchanged permissions and full MIT notices are verified. [Current checksums](COMPACT_CHECKSUMS.json). No dependencies, permissions, backend, features or schema versions were added.

The user reported that the preceding build's functionality worked and supplied its Safari appearance. This compact build has been checked in Chromium mobile emulation (320/390px, light/dark, and short landscape); physical iPhone Safari/Orion touch, keyboard and zoom behavior still need a device check. Actual unpacked extension installation remains subject to the managed-browser limitation recorded in the initial report. Existing closed-root, inaccessible-frame, search/copy and capture bounds continue to apply. No merge or release is performed by this update.

Update the saved bookmark URL from this branch's complete `Nous_Bookmarklet.txt` Raw line, or extract/reload the regenerated Chrome ZIP. [Current usage and installation](USAGE.md).
