# Developer interface refinements — Nous 2.6.1

Enable **Developer mode**. The existing inspector, tabs, themes, resource engine, captures and exports remain in place; Notes and Inspection Lock sit beside the existing mode switch.

## Frame gestures

Drag any non-interactive area of the upper brand/header or source/status row; the grab separator still works. Buttons, links, labels, inputs, selects and editors retain their normal behavior. Peek retains its independent handle/title bar.

Movement has a 4px deliberate-drag threshold and is coalesced into animation frames. Near 25%, 50%, 75% or the available maximum, the handle shows a small snap label; release gently settles to that height. Snapping is confined to a roughly 6–14px neighborhood, not a forced set of panel sizes. Reduced-motion settings disable the short snap transition. Minimum readable heights and split-Peek constraints can make the smallest percentage unavailable on short viewports; Developer's main-frame minimum is 180px and Standard retains its existing 280px minimum, both bounded by available space. Maximum leaves the existing 12px top margin.

Keyboard: focus the separator and use arrows for 28px adjustments, Page Up/Down for the next available size mark, Home for minimum and End for maximum. Escape, cancellation, window blur or page exit cancels an active gesture and restores its starting size. Pointer capture failure/loss retains window tracking; other fingers cannot take over the gesture.

During a gesture, Nous shields page interaction and suppresses selection/scroll conflicts. Its Elements observers/highlights and current Content observation pause, then refresh on release. The website's own code continues running. No site timers are paused, no scripts are rewritten and no extra polling is installed.

The last deliberately selected height persists through the existing **Remember resized panels** preference, including across inspector relaunches on the same website. Temporarily constrained visual viewports no longer overwrite that desired height. Explicit sizes selected inside Content, Workbench or the Elements workspace also become their return height. Turning Remember off keeps changes for the current inspection without saving a new opening size. Standard retains its existing compact-header arrangement; only Developer's very short/narrow frame needs tighter spacing to keep its extra controls reachable.

## Nous Notes

Tap the notebook icon. A small dropdown uses the existing Nous symbol and palette; it does not navigate away or rebuild the current panel.

- Type plain text. Saving is debounced by 350ms and flushed on page/volume changes, dismissal, visibility/page exit and Nous Close. Unicode and composition input are preserved.
- Use the page selector or arrows for numbered pages; **+** beside the page controls adds one.
- Use the volume selector to switch named volumes. The pencil renames the current volume; **+** beside it adds a volume. Each volume remembers its selected page.
- Tap ×, the notebook icon, outside the editor or Escape to dismiss. Current results, selection, search, rules, captures and live edits remain intact.

Notes are stored **for the current website**, using `__nous_notes_v1`, separate from preferences and Content collections. They are local plain text, not encrypted or synchronized, and clearing website data can remove them. The bookmarklet cannot provide a global cross-site store. Denied/private/quota-limited storage is reported; the in-memory draft remains available while this Nous instance stays open. Copy temporary notes before leaving. Malformed stored data and concurrent changes are preserved rather than silently overwritten.

Limits: 20 volumes, 100 pages per volume, 32,768 characters per page, 524,288 total characters and a 1.2-million-character encoded storage bound. At a limit the draft remains visible with an explanation; page changes do not silently discard an over-limit draft. This is a minimal notebook, with no rich text, document import, publishing or added navigation tab. Notes and their UI are excluded from page extraction, preserved captures and Sources.

## Inspection Lock

Tap the lock icon to block interaction with the page underneath Nous. Its pressed state is highlighted; tap again or press Escape to unlock. Notes, resize, inspector panels, Peek, exports and selection remain available. Elements **Pick** can inspect through the shield using accessible hit testing, including accessible open roots/frames, without activating the page element.

The lock is temporary, not a saved setting. Standard mode, minimize and Close release it. Closing removes active gesture/lock listeners and overlays. It is an interaction aid, not a security boundary or a way to suspend website code, browser chrome, authentication or access restrictions. Earlier page-global event listeners can observe events before Nous; inaccessible frames/closed shadows retain their existing limits.

## Architecture and compatibility

`interface/notes.js` separates the bounded notebook model/validation from its small editor controller. `interface/lock.js` owns the active interaction shield/listeners and explicit hit testing. The existing root frame handler, preferences and layout retain responsibility for sizing; `elements/ui.js` and `content/ui.js` expose suspension hooks without changing extraction or capture models. Feature exposure remains bundled and Developer-only. All UI stays inside the existing Shadow host and uses existing cleanup, icons, theme variables and export paths.

The scanner, media, fidelity, rule engines and privacy/export algorithms remain unchanged; Content's reported app version advances to 2.6.1. No new runtime dependencies, permissions, external services or automatic asset acquisition are introduced. Bookmarklet, preview and both extension runtimes share the same engine.

Physical iPhone Safari/Orion 2.6.1 validation is still needed for native keyboard/visual-viewport changes, touch selection, scroll boundaries, rotation, native grants/menu and downloads/share. Headless mobile emulation and Xcode compilation are recorded separately below. Existing native signing instructions still apply to both bundles.

## Build and installation

```sh
node build.cjs
python3 chrome-extension/package.py
node tests/notebook.cjs
node tests/interface-refinement-browser.cjs
node tests/interface-refinement-safety-browser.cjs
node tests/interface-refinement-layout-browser.cjs
node ios-safari/build.cjs --check
python3 ios-safari/generate-project.py --check
```

Use the entire raw `Nous_Bookmarklet.txt` line to replace an existing saved bookmark's URL; it must begin `javascript:`. Visit the webpage, tap the saved Nous bookmark and enable Developer mode. Chrome: replace/extract `chrome-extension/Nous-Chrome.zip`, then Reload the unpacked extension on `chrome://extensions`. Orion retains its existing installation path. Native Safari: download the successful Actions run's unsigned IPA, sign both app and `.appex`, install and enable Nous in Safari Extensions. [Exact native setup/signing instructions](../../ios-safari/README.md).

## Verification actually performed

Verified **2026-12-15**, runtime `697ed459678f80aeaf4495a4fab4ef23ba2760f3`, based on 2.6 main `0a97f2bac7becf7add8526f4402719a69ccfa828`. [Machine-readable results](refinements/TEST_RESULTS.json) · [Checksums](refinements/CHECKSUMS.json) · [Preservation comparison](refinements/PRESERVATION.json).

| Check | Result |
| --- | --- |
| New touch/notes/lock integration in source, bookmarklet, preview, Chromium and iOS wrappers | 11 each; 55 passed |
| Storage, composition, reload, cancellation, fallback, focus, scroll and draft-limit safety | 11 passed |
| Light/Dark/Dracula at 390×844, 320×568, 280×430 | 9 passed |
| Notebook model/validation/persistence scenarios | 7 passed |
| Existing Standard/Developer integration, all five entry points | 14 each; 70 passed |
| Existing browser regression suites, including Live Workspace | All 24 passed |
| Existing Node suites plus notebook suite | 20 passed; 5 historical comparison suites skipped |
| Actual javascript: URL activation / Safari launcher / IPA fixtures | 11 / 11 / 8 passed |
| Chrome ZIP reproducibility, CRC, checksum and identical iOS runtime | Passed |
| Real macOS/Xcode arm64 archive and unsigned IPA validation/upload | Passed |
| Actual unpacked Chrome installation | Skipped: browser administrator policy disables it |

The suites cover existing Content/captures/collections, all export formats/redaction, resource discovery, media/native Preview, Peek contrast, Reveal, Sources, themes, presets, workers/CSP, Elements, live editing, provenance, mode persistence and lifecycle cleanup. New checks confirm unchanged Workbench result IDs/selection after Notes, actual reload persistence, capture/source exclusion, pointer-capture failure, native touch and touch-event fallback, batched movement, cancellation, dynamic DOM catch-up, remembered advanced-view sizes, lock picking and restoration of page input after Close.

The five historical skips require absent 1.3/1.4/1.5/pre-2.0 source baselines and are not counted as passes. No browser administrator policy was bypassed. Direct comparison against 2.6 confirms an unchanged scanner and 21 engine/theme/native modules; Content's engine differs only in its reported app version. Permissions and launchers are unchanged. New behavior is confined to the interface and its lifecycle hooks.

Two real regressions caught during development now have coverage: a compact header could intercept Rescan on a short Standard viewport, and wheel/navigation scrolling over a Nous control could reach the underlying page while locked. The final suites verify both corrected behaviors. Notes also retain the previous volume and unsaved draft when creation/storage bounds are reached.

## Measurements and packages

| Distribution | Before: 2.6 | After: 2.6.1 | Difference |
| --- | ---: | ---: | ---: |
| Readable source | 536,807 B | 563,548 B | +26,741 B |
| Bookmarklet | 519,132 B | 545,717 B | +26,585 B |
| HTML preview, both payloads | 1,073,676 B | 1,127,401 B | +53,725 B |
| Chromium/Orion ZIP | 164,130 B | 171,302 B | +7,172 B (4.4%) |
| Unsigned iOS IPA | 247,539 B | 254,701 B | +7,162 B (2.9%) |

The identical extension runtime is 564,199 bytes. Chrome ZIP SHA-256: `b458cfd750805a8cb81330d558cc0090e06c223eac5a104c90a59b43ac59cf69`.

The [controlled benchmark](refinements/BENCHMARK.json) used a 3,000-link fixture, Chromium 390×844 touch/mobile emulation, 4× CPU throttle, two warmups and five measured bursts. **100 move events scheduled one resize callback per burst**, with zero host `querySelectorAll` calls or network requests during the measurement. Median dispatch time for 100 events was **1.6 ms**; the JavaScript resize callback was **1.7 ms**. This measures event coalescing and callback work, excluding browser painting/compositing; it is not physical iPhone timing or a 60fps guarantee. Notes are loaded lazily, auto-save is debounced and no polling/new observer/dependency is installed.

[Successful native Actions run](https://github.com/JellyFangThunderBucket/Nous/actions/runs/49468723019) · [Download Nous-unsigned-iOS](https://github.com/JellyFangThunderBucket/Nous/actions/runs/49468723019/artifacts/16846981414) · [Native build metadata](refinements/IOS_BUILD.json).

macOS-15 / Xcode 16.4 compiled the app and embedded Safari extension for arm64 iOS devices, version 2.6.1/build 1, minimum iOS 15.4. The existing validator confirmed both bundle identifiers, `com.apple.Safari.web-extension`, local assets, source hash, unchanged activeTab/scripting permissions, ZIP integrity and unsigned/unprovisioned state. The expected App Intents warnings reflect the absence of that optional framework. IPA SHA-256: `1face3b65a2a82b6a9f91c01cb3b2ef2c44cbdfca9e7c27e5a1ba31502827374`.

The 251,440-byte artifact ZIP contains `Nous.ipa`, `Nous.ipa.sha256` and `Nous-build.json`; its digest is `f52335a1add86442c680e81f1d93116ca548092609630eb4a6e0a7fb647e8091`. Access requires repository permission; the artifact expires after 30 days and the workflow can rebuild it. Both bundles require compatible signing/provisioning before device installation. Signing changes the checksums.

Screenshots: [Light](refinements/notes-light.png), [Dark](refinements/notes-dark.png), [Dracula](refinements/notes-dracula.png). No physical iPhone Safari/Orion 2.6.1 run was performed; keyboard, rotation, touch-selection/scroll boundaries and native installation/grants remain device checks.
