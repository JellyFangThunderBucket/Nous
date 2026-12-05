# Semantic workbench status feedback

The existing Extract status bar now distinguishes errors (red with an error icon), warnings (amber), completed successful operations (green), and information (neutral). Every state has a visible text label and its own inline icon; color is not the only signal. Messages remain plain text, the existing polite live region is retained, and decorative icons are hidden from accessibility output. No extraction engine, attribution, collection schema, permission or external dependency was changed.

Statuses are assigned explicitly at their producers, rather than guessed from message wording. Invalid rules, source/query failures and failed imports are errors. Partial/limited/degraded extraction, retention/storage issues and stage limits are warnings. Completed extraction, source/file loads and saves are successes where appropriate. Preparing, changed rules, cancellation, pausing and empty matches are informational. A saved-library warning remains visible after controller initialization. Green indicates an operation completed; it does not establish a match's identity, ownership or playback validity.

A failed extraction preserves the last successful results, their IDs, selection, expanded inspector and Copy behavior. Retry can replace the error with a new successful result. This update does not clear or fabricate records when a query fails.

## Automated verification

**20 targeted runs passed, zero failures/skips.** The new status suite has **24 scenarios in each of source, bookmarklet, preview and Chrome (96 executions)**. The existing workbench suite has 25 scenarios per entry (100 executions). Supporting checks cover core/build parity, extraction/pipelines/configuration, worker isolation and safety, actual javascript: URL activation, Chrome package contracts, settings/touch, media/fonts, bookmarklet entrypoints/Trace, Content UI, capture diagnostics and media resolution.

Status checks exercise regex/CSS/JSON failures after success, unchanged results/selection/inspection, successful retry, informational empty/cancel states, amber bounds/degraded execution/storage warnings, recovery, cold-library warning visibility, plain-text rendering of HTML-shaped errors, semantic labels/icons/live-region attributes and computed colors. Light/dark error screenshots were visually inspected at a 390 CSS-pixel mobile viewport.

Computed foreground/background contrast for all eight theme/status pairs exceeds 4.5:1 for normal text; the minimum is **6.67:1**, and the range is **6.67:1–9.23:1**. Icons use the same foreground color. This checks these status palettes, not whole-application accessibility or physical VoiceOver behavior.

The automated browser is Chromium with mobile/touch emulation. The [user's physical Safari passes](PHYSICAL_VALIDATION.md) apply to build 72e9000 before this styling update. New colors/announcements still need a device recheck. **CSV, TSV, Markdown and HTML exports remain unverified in that physical session**, even though existing automated export checks passed here.

## Builds

All affected distributions were regenerated through the existing workflow. Two complete builds produced identical hashes; Chrome source provenance, ZIP integrity and checksum checks passed. No new build dependency was introduced.

| Artifact | Before bytes | After bytes | Change |
| --- | ---: | ---: | ---: |
| Source | 385,679 | 388,688 | +3,009 |
| Bookmarklet | 371,258 | 374,243 | +2,985 |
| HTML preview | 772,541 | 778,648 | +6,107 |
| Chrome ZIP | 122,253 | 123,005 | +752 |

[Actual test output](STATUS_TEST_RESULTS.txt) · [test/contrast manifest](STATUS_TESTS.json) · [package hashes](STATUS_PACKAGES.json). To reproduce: run node tests/workbench-status-browser.cjs with NOUS_ENTRY set to source, bookmarklet, preview and chrome, then the supporting commands listed in the test output. Rebuild with node build.cjs and python3 chrome-extension/package.py; verify with python3 chrome-extension/package.py --check.
