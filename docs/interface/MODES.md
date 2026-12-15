# Standard and Developer — Nous 2.6.1

Nous starts in **Standard**. Use its upper-right **Developer mode** switch whenever you need the full inspector. This is an interface choice; both profiles use the existing engine, resource inventory, capture store and export/privacy code.

| Workflow | Standard | Developer |
| --- | --- | --- |
| Resource discovery, search, full-URL Copy, Peek, Reveal | Available | Available |
| Links, images, video, audio and Styles/fonts | Available | Available |
| Content extraction, search, captures and collections | Available | Available |
| Built-in extraction presets and source selection | Find preset → Run | Editable rule library |
| Result selection, inspection, Copy, save and all exports | Available | Available |
| Themes and ordinary appearance/panel settings | Available | Available |
| Elements and Sources | Hidden | Available |
| Live HTML/text/attribute/inline CSS editing, undo/history, pseudo inspection | Hidden | Available |
| Nous Notes and Inspection Lock | Hidden | Available |
| Custom Regex, CSS, JSONPath, XPath and rule configuration | Hidden | Available |
| Pipelines, intermediate stages and source diagnostics | Hidden | Available |
| Technical category tabs, detailed provenance/diagnostics, control customization | Hidden | Available |

The **All** inventory and search still include every discovered resource. Mode selection never filters exported data, raises/reduces engine limits or changes attribution. Warnings, incomplete extraction and playback uncertainty remain visible in Standard; advanced diagnostic detail is optional. Existing user visibility settings still apply in Developer mode.

## Everyday extraction

1. Tap **Extract**, choose a **Find** preset and a source, then **Run**.
2. Select results individually or together. Expand a result for its complete value and source context; URLs remain clickable and can use Peek.
3. **Copy selected**, **Save selected** into native Content captures, or choose an export format and **Export selected**.

Text-pattern presets initially read **Visible page text**; choose **Manually pasted text** or a local file to supply your own input. Structured/resource presets start with their appropriate existing source. Developer retains its original preset defaults.

Presets remain heuristics backed by the existing bounded engines. Standard can use built-in structured presets without exposing their syntax. It never executes hidden custom rule edits or pipeline stages. All current sources, privacy filters, parser/worker fallbacks and error handling still apply.

## Switching and persistence

The switch is available across panels and stays reachable on short/narrow layouts. In the compact layout it moves alongside the header controls; when inspection history needs its Back button, both Back and the mode switch stay visible. A minimized inspector must be restored to show its controls.

Switching changes scoped CSS and small UI state synchronously. It does not scan the page, fetch resources, recreate the engine or erase result elements. Workbench values, result IDs, selection, expansion, custom drafts, stages and saved data remain intact. Running work and pending live evaluation are cancelled so a hidden custom operation cannot finish later and trigger actions. The previous successful results remain available; the status explains which rule a new Run will use.

Leaving Developer while Elements or Sources is active returns to resources through the existing cleanup paths. Elements stops page observation and highlighting. Sources retains its serialized snapshot for reopening if the inspected context has not changed; a changed context receives a fresh source view. Saved captures and their original preserved source are never overwritten.

The mode is stored as `interfaceMode` (`standard`/`developer`) in the existing `__nous_preferences_v1` object. Old or invalid values default to Standard while recognized settings remain intact. The storage scope is the current website, matching existing Nous preferences: bookmarklets cannot create a global cross-site store. Private browsing, denied storage or quota errors can make settings temporary; Nous explains when it cannot save. Reset settings restores Standard. Mode changes do not alter collection or reusable-rule schemas.

Chrome's **Developer mode** on `chrome://extensions` is a separate installation control. Turning that on to load the extension does not turn on Nous's Developer interface.

## Feature architecture

- `interface/features.js` declares the frozen capability catalog, known modes, exposure rules and generated Shadow DOM CSS. Every current capability has `delivery: 'bundled'`; `available()` and `visible()` are separate questions.
- `interface/ui.js` owns mode preference application, safe suspension and the switch. The existing preference sanitizer/persistence handles legacy migration and storage failures.
- `data-nous-feature` annotations express presentation intent in existing panels, tabs and lazily generated records. Generated CSS applies to future rows as well as initial markup; toggling does not rebuild them.
- `workbench/ui.js` keeps one controller and engine. Standard reads a shipped preset and no stages; Developer reads the existing editable form. The preset choice and custom draft coexist. Source capture uses the effective rule's format, not hidden editor settings.
- Existing discovery, interpretation, classification, capture IDs/history, storage and privacy/export modules retain their responsibilities. No remote dependency, permission, account, activation or payment flow is introduced.

A potential Pro edition belongs in a separate capability-availability policy, independent of the interface profile. The catalog's delivery metadata and `available()` boundary provide that extension point. Developer mode is not a license, entitlement or security boundary; it currently exposes the complete bundled experience. No Pro tier, subscription, paywall or licensing service is implemented.

## Build and verify

```sh
node build.cjs
python3 chrome-extension/package.py
node tests/interface-modes.cjs
node tests/interface-modes-browser.cjs
node tests/interface-lifecycle-browser.cjs
NOUS_ENTRY=bookmarklet node tests/interface-modes-browser.cjs
NOUS_ENTRY=preview node tests/interface-modes-browser.cjs
NOUS_ENTRY=chrome node tests/interface-modes-browser.cjs
NOUS_ENTRY=ios node tests/interface-modes-browser.cjs
node ios-safari/build.cjs --check
python3 ios-safari/generate-project.py --check
```

Browser checks require the existing local Playwright/Chromium test environment, not application runtime dependencies. The iOS Actions workflow builds an unsigned device IPA with both native bundles; [signing and installation](../../ios-safari/README.md) are unchanged. Chromium mobile emulation does not establish physical Safari/Orion behavior. See the [verification report](REPORT.md) for actual runs, sizes, timings and limitations.

## Preserved full version

Before implementation, the full current interface at `502958e23558b5eb1a71f2a3bd846f1625366626` was published as the [v2.4.0-full-interface release](https://github.com/JellyFangThunderBucket/Nous/releases/tag/v2.4.0-full-interface). Its source archive contains the bookmarklet, preview, Chrome ZIP, native iOS target and complete source/tests. The release was created and its annotated tag verified before changing implementation files. Use that tagged distribution to inspect or restore the previous interface.

Live Workspace edits survive mode changes but cannot be applied while Standard is active. An optional modified-document notice remains visible in either mode after an explicit edit. Saved captures stay read-only; [undo lifetime, conflicts and provenance](../workspace/USAGE.md).

[Frame gestures, Nous Notes and Inspection Lock (2.6.1)](REFINEMENTS.md) add compact Developer utilities over the same inspector. Notes stay separate from captures; the page lock is temporary and clears when leaving Developer mode.
