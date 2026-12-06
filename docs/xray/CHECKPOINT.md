# Hit-Box & Tap-Trap X-Ray — saved implementation checkpoint

Saved at the user's request before further validation; branch `codex/tap-xray`, based on main `b81c06c`. This is a working implementation checkpoint, not a completed release or a claim of physical Safari compatibility.

## Try it

Use this branch's `Nous_Bookmarklet.txt` as your saved bookmark URL, starting with `javascript:`. From a signed-in GitHub file view, choose **Raw** and copy the complete line. Launch Nous on the page and tap the target/crosshair icon next to Minimize. The corner pill has **Targets**, **Overlaps**, **Tap X-Ray** and **Close**. Close or Escape restores the inspector. The Chrome ZIP contains the same engine; extract, open `chrome://extensions`, enable Developer mode and Load unpacked.

Green means both visible target dimensions are at least 48 CSS pixels; smaller targets show their exact dimensions. Red dashed outlines/connectors indicate edge distances below 8px. Purple `Overlay?` labels are potential interceptors, not proof of harmful behavior. Tap a page element to see a ripple and the browser-exposed receiver/underlying interactive target. Page taps keep their normal behavior.

## Implemented

- A single fixed, pointer-transparent Shadow host (the existing Nous host when integrated), two canvases, compact controls and fading hit-stack toast. Own UI is excluded.
- Explicit interactive selectors and computed pointer cursors, with inherited icon ownership, clipped rectangles, open Shadow DOM and accessible same-origin frames.
- Edge-distance sweep with bounded comparisons; transparent/zero-opacity positive-z overlays and browser hit testing.
- Passive capture-phase pointerdown, or touchstart fallback; no script execution, fetching, playback, form-value capture or transmission.
- Incremental indexing, requestAnimationFrame coalescing, intersection/resize/mutation observers, bounded canvas pixels and cancellation/destruction.

## Verified so far

- 9 geometry scenarios passed: 48px boundary, fractions, exact labels, distances, fragment deduplication, nested owners, sweep/brute-force equality, caps, clipping and transparency.
- 14 standalone mobile Chromium checks passed. Full results: [BROWSER_CHECKS.json](BROWSER_CHECKS.json). Includes all requested selectors, transparent interceptors, actual page click passthrough, open Shadow DOM, inaccessible frames, scaled-frame touch coordinates, mutation/resize/scroll updates, independent toggles and idempotent close.
- Existing core and synthetic entry-point checks passed during implementation. Final checkpoint build reran core and geometry checks successfully.
- The bookmarklet, preview and Chrome engine were regenerated using the existing packaging workflow; Chrome ZIP integrity/checksum validation is recorded with this checkpoint.

## Exact interruption point / remaining work

An instrumented lifecycle/fallback suite was being completed. Its initial cleanup assertion counted 13 Playwright-installed global event listeners and one observer as if they belonged to X-Ray. The saved initial failure documents this test-harness issue; a follow-up pre-initialization attempt still counted the same Playwright allocations. Both failures are saved. The instrumentation still needs to distinguish test-runner allocations from module allocations. Do not interpret that failed assertion as a confirmed application leak. The suite and all implementation work are preserved.

Still needed before marking ready: finish lifecycle/fallback instrumentation, four-distribution integration checks, full regression run, scroll/launch performance measurements, mobile light/dark visual review, package size comparison, final documentation and physical Safari/Orion checks. No 60fps claim is made. The prior physical Safari report applies to build 72e9000, not this mode.

## Bounds and limitations

Indexing is capped at 20,000 elements, 3,000 candidates, 400 visible targets, 800 rectangles, 8 fragments/target, 8 frames and 80 scopes. Pair checks, overlay probes, toast content, ripple count and canvas resolution are also bounded. The summary marks partial or inaccessible scope. Transparent containers may intentionally receive touches, occluded targets can still be geometrically visible, and delegated handlers cannot be inferred reliably. Closed Shadow DOM and cross-origin frame contents stay inaccessible. Rotated/skewed transforms and unusual stacking/native controls need additional device verification.

## Resume

Read this checkpoint and `git status` first. Preserve the feature branch and completed work. Relevant commands: `node build.cjs`, `node tests/xray.cjs`, `node tests/xray-browser.cjs`, `node tests/xray-lifecycle-browser.cjs`, `python3 chrome-extension/package.py --check`. Broader regression commands are in `TESTING.txt` and the existing versioned reports.

## Saved artifacts

[Integrated mobile screenshot](preview-mobile.png). Chrome checkpoint ZIP: 132,469 bytes. SHA-256 is stored alongside the ZIP in `chrome-extension/Nous-Chrome.zip.sha256`.
