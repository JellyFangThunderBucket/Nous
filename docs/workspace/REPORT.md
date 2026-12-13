# Nous 2.6 — Live Workspace verification

Implemented on `codex/live-workspace`, based on 2.5 main `e4857b6e777950c9fa56d76ed74068f88d61f8c2`. Runtime checkpoint: `7b5a56eeb5335b52098eb698baf0a433d69b91dd`. Verified 2026-12-13. [Usage/install](USAGE.md) · [Architecture](ARCHITECTURE.md) · [Recorded results](TEST_RESULTS.json) · [Checksums](CHECKSUMS.json).

## Delivered behavior

Developer Elements now provides explicit live text, child HTML, attribute and inline CSS editing, duplication/removal, conflict-aware Undo/Redo/Reset and a sanitized JSON modification journal. Typing has no effect until Apply. Original child nodes are retained for feasible undo; newer conflicting page state is not overwritten. The session is bounded and does not introduce another tab, dependency, permission, observer or polling loop. Standard remains the default.

CSSOM pseudo-elements are virtual nodes in the existing tree, with generated-content evidence and computed-property reports. Automatic before/after/marker discovery is limited to expanded/selected hosts and a 64-read automatic budget. The fixed manual picker also covers first-letter/first-line/backdrop when advertised by the browser. Unsupported/restricted/stale readings are explained. Pseudo geometry, exact painted text and fragment existence are not fabricated.

Saved captures remain read-only and original records stay unchanged. Later edited-page captures, derived interpretations, Workbench matches, collection imports and all six Content export formats retain local-modification provenance. Closing leaves explicit DOM edits in place and releases undo references; a minimal validated per-document WeakMap summary lets later inspections recognize the modified document. Prior-session undo is unavailable and is labeled.

The privacy audit reproduced and fixed a regression in the initial source-state labeling: cloning live rows lost their origin WeakMap entry, which prevented a later private transition from suppressing old rendered values. Labeling now retains the fresh row identity; the new regression verifies all six exports and capture after the element becomes private. Combined-capture deduplication also retains each observation's source-state differences.

## Verification performed

Environment: Linux, Node 24.22.1, Python 3.12.14, Chromium 156.0.8078.79. Mobile/touch emulation at 280, 320 and 390 CSS pixels; separate existing desktop fixtures. This does not establish physical Safari/Orion compatibility.

| Check | Result |
| --- | --- |
| Live workspace native DOM/CSSOM core | 22 passed |
| Integrated editing, history, saved guards, capture immutability and relaunch provenance | 11 each in source, bookmarklet, preview, Chromium wrapper and iOS wrapper; 55 passed |
| Mobile layout, editor font size, status contrast, error retention, history/controls | 9 passed across Light/Dark/Dracula and 390×844 / 320×568 / 280×430 |
| Capture/export/import/reinterpretation/ZIP/Workbench provenance and privacy transitions | 8 passed |
| Existing Standard/Developer integration | 14 each in all five entry points; 70 passed |
| Existing browser regression suites | All 20 passed |
| Existing Node regression suites | 19 passed; 5 historical comparison suites skipped |
| Actual javascript: URL activation and preview installation payload | 11 passed |
| Safari launcher / native IPA fixture validation | 11 / 8 passed locally and in macOS CI |
| Shared-engine identity, deterministic project/resources, Chrome ZIP reproducibility/CRC/checksum | Passed |
| Real macOS/Xcode arm64 device archive and unsigned IPA validation/upload | Passed |
| Actual unpacked Chrome installation | Skipped: administrator policy disables unpacked extensions |

Core tests cover node/listener identity, safe inert HTML, attribute presence versus empty values, CSS restoration after hiding, duplicate/remove insertion gaps, external conflicts, route/binding staleness, privacy/forms/closed shadows, scripts/custom constructors/active URLs, same-origin frames/open shadows, no-ops, bounds, redaction, attribute ordering, partial browser failures and pseudo API failures/budgets. Traversal rejects oversized existing subtrees before allocating a large child queue.

The 20 existing browser suites cover Elements (36 checks), Workbench (25), Capture Fidelity (12), Content UI (54), media resolution (30), worker/CSP safety (17), semantic statuses (24), Dracula (12), Peek contrast (5), plus extraction diagnostics, live accuracy, export redaction, pre-playback video, Content engine, Sources, Reveal, Trace, preferences, extension wrapper and interface lifecycle. The live-workspace matrix ran again after the privacy correction. Existing full-interface regressions explicitly opt into Developer mode; dedicated mode tests exercise Standard.

The five historical skips require absent 1.3/1.4/1.5/pre-2.0 source baselines and are not counted as passes. [Preservation checks](PRESERVATION.json) separately confirm that the scanner function, 15 unrelated engine/native modules and browser permissions are unchanged from 2.5. Chromium/iOS bundle runtimes are byte-identical. No browser administrator policy was bypassed.

## Size and responsiveness

| Distribution | Before: 2.5 | After: 2.6 | Difference |
| --- | ---: | ---: | ---: |
| Readable source | 492,702 B | 536,807 B | +44,105 B |
| Bookmarklet | 475,911 B | 519,132 B | +43,221 B |
| HTML preview, both payloads | 985,780 B | 1,073,676 B | +87,896 B |
| Chromium/Orion ZIP | 152,006 B | 164,130 B | +12,124 B (8.0%) |
| Unsigned iOS IPA | 235,387 B | 247,539 B | +12,152 B (5.2%) |

The identical extension runtime is 537,458 bytes. No runtime dependencies were added. [Machine-readable sizes and hashes](CHECKSUMS.json).

[Paired benchmark](BENCHMARK.json): 3,000 paragraphs with nested text (>12,000 DOM nodes), pseudo CSS on every paragraph, 390×844 touch emulation and 4× CPU throttle. Alternating 2.5/2.6 runs used two warmups and five measured passes each. Median Elements open including layout was **61.2 → 58.1 ms**; selector selection including completion/layout was **103.7 → 108.5 ms**. New explicit attribute Apply/render measured **109.5 ms**, Undo/render **97.8 ms**. There were zero network requests during measured operations. The small open difference is measurement variation, not a speedup claim. Samples were taken at `9c01d30`, before the final row-identity privacy correction; Elements rendering/editing code is unchanged by that correction. No cold-start, heap-size, battery, physical-device or 60fps guarantee is claimed.

History retains at most 100 changes, 5,000 node units, approximately 1 MiB of before/after UTF-16 strings and 500 events; each editable subtree is limited to 500 nodes and input to 32,768 characters. CSSOM output is bounded. Existing scan caps and observer throttling/cleanup remain intact; editor lifetime reuses that lifecycle.

## Native iOS delivery

[Successful Actions run](https://github.com/JellyFangThunderBucket/Nous/actions/runs/49164689923) · [Download Nous-unsigned-iOS](https://github.com/JellyFangThunderBucket/Nous/actions/runs/49164689923/artifacts/16697552472) · [Build metadata](IOS_BUILD.json).

macOS-15 / Xcode 16.4 compiled and archived the app and embedded `.appex` as arm64 iOS device executables. The native validator confirmed version 2.6.0/build 1, minimum iOS 15.4, IDs `com.jellyfangthunderbucket.nous` / `com.jellyfangthunderbucket.nous.SafariExtension`, extension point `com.apple.Safari.web-extension`, unchanged activeTab/scripting permissions, local assets and the final engine hash. It validated ZIP CRCs and unsigned/unprovisioned state on the runner. Expected App Intents metadata warnings reflect the absence of that optional framework.

The artifact ZIP is 244,304 bytes and contains `Nous.ipa`, `Nous.ipa.sha256`, `Nous-build.json`. IPA SHA-256 is `ad57affb9ee49cc41793e7628ac09f31824ee623dc8074cc05b174006e59b3fa`; artifact ZIP digest is `683ccd33078c8f7c4bd277251579d6efef5d24cd5d19ae74f234daa0d860c80b`. These apply before signing. Artifact access requires repository permission and expires after 30 days; the workflow can rebuild it. Both bundles still need compatible signing/provisioning before installation. [Exact setup/signing instructions](../../ios-safari/README.md).

## Limits and device checks

- Physical iPhone Safari/Orion 2.6 validation remains outstanding: keyboard/visual viewport, touch selection/scroll/rotation, native launcher/grants, clipboard, share/downloads, CSP and framework reactions. Earlier 2.3 device results are not reused as 2.6 validation.
- Inline CSS only; no stylesheet-rule editing or pseudo-style rewriting. Child HTML preserves the selected root. Forms/private/editable/executable/custom/embedded/root/SVG targets and unsafe markup remain restricted. The editor explains when a narrower target is needed.
- Browser CSSOM support varies. Computed pseudo properties do not establish rendered fragments, exact counter/attr text or geometry. CSSOM-only insertRule changes require Refresh; no new style polling is installed.
- Undo restores feasible native DOM/inline style changes, not network requests, existing page callbacks, framework state or external effects. A framework can replace edited nodes; stale/conflict checks leave newer state intact. Closing releases the current journal; previous-session edits cannot be undone later.
- The page-memory modification marker is local evidence, not tamper-proof attribution. Existing captures remain immutable. No authentication/access/CORS/DRM boundary is bypassed and no extracted script is executed.

Screenshots: [Light](screenshots/workspace-light.png), [Dark](screenshots/workspace-dark.png), [Dracula](screenshots/workspace-dracula.png). Controls stay in the existing compact Elements panel; the editor can scroll on short screens and its text field uses 16px type to avoid Safari's small-input zoom trigger.

## Modified areas

New `elements/pseudo.js`, `workspace.js`, `workspace-ui.js`; existing Elements model/controller/panel/styles and feature catalog. Content engine/UI and Workbench source/result modules add compact provenance without replacing their storage/export systems. Root build/source, versions, bookmarklet/preview and both extension resources/packages were regenerated. Tests add real DOM/CSSOM, integration, safety, provenance, mobile and benchmark coverage; existing test version/stub expectations were updated. Usage, architecture, changelog and this verification record complete the delivery. Native Swift, launchers, scanner, media engine, themes and permissions remain unchanged.
