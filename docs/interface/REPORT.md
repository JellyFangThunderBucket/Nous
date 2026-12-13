# Nous 2.5 interface modes — verification

Verified 2026-12-13, implementation `3c63b3fc71500cd7eb4848a6d5795ea57fae77f7`. [Usage and architecture](MODES.md) · [Machine-readable results](TEST_RESULTS.json).

## Preservation and implementation

Before editing implementation files, the complete main revision `502958e23558b5eb1a71f2a3bd846f1625366626` was preserved in the published [v2.4.0-full-interface release](https://github.com/JellyFangThunderBucket/Nous/releases/tag/v2.4.0-full-interface). Its annotated tag was pushed and verified against that commit. The source archive includes the existing installable bookmarklet, preview, Chrome ZIP and iOS target.

Standard is the new default. Its labeled upper-right Developer mode switch exposes the existing full toolset through a small interface-policy module. Both profiles share one scanner, workbench controller, source adapters, parser/worker engines, capture/history store and privacy/export system. A direct comparison with the preserved release confirms the scanner function and 15 core model/engine/interpretation/storage/export modules are byte-identical. UI changes do not change engine limits, data schemas, browser permissions or attribution rules.

Switching retains workbench DOM/results, IDs, selections, drafts, stages and saved data. It stops pending custom work, safely closes advanced views and writes only the existing preference object. Standard runs shipped presets with no hidden custom stages. Text-pattern presets start with Visible page text; structured/resource presets retain their appropriate sources. Errors, incomplete extraction and playback uncertainty remain visible.

## Verification actually performed

Local browser: Chromium 156.0.8078.79 on Linux; 280/320/390px mobile/touch emulation plus the existing desktop fixtures. Node 24.22.1, Python 3.12.14. This does not establish physical Safari/Orion compatibility.

| Check | Result |
| --- | --- |
| New mode integration: source, bookmarklet, preview, Chrome wrapper, iOS wrapper | 14 checks each; 70 passed |
| Mode lifecycle: catastrophic worker cancellation, retained result IDs, observers, keyboard/short viewports, destroy | 5 passed |
| Capability catalog/defaults/validation | Passed locally and in macOS CI |
| Existing Node suites | 19 passed; 5 historical comparison suites skipped |
| Existing browser regression suites | All 20 passed |
| Additional bookmarklet and preview synthetic entry-point checks | Passed |
| Safari launcher / IPA unit fixtures | 11 / 8 passed locally and on macOS |
| Deterministic Xcode project and bundled-engine checks | Passed |
| Chrome ZIP identity, reproducibility, CRC and checksum | Passed |
| Actual Xcode device archive / unsigned IPA validation and upload | Passed |
| Actual unpacked Chrome installation | Skipped: administrator policy disables unpacked extensions |

The existing browser suites include Workbench (25), Elements (36), worker/CSP safety (17), Capture Fidelity (12), media resolution (30), Content UI (54), Dracula (12), Peek contrast (5), semantic status (24), plus live accuracy, export redaction, pre-playback discovery, extraction diagnostics, content-engine, Sources, inspection history, Reveal and preference checks. Existing full-interface tests explicitly opt into Developer mode; their assertions remain in place. The new matrix tests Standard without that helper, including all six extraction-result exports, native capture/collection saving, actual reload persistence, source-snapshot retention and blocked-storage behavior.

The five historical comparison skips require absent Nous 1.3/1.4/1.5/pre-2.0 baselines. They are not counted as passing. Separate scanner/core-module comparisons against the newly preserved 2.4 release passed. No browser administrator policy was bypassed. Commands, outputs and skip explanations are recorded in `TEST_RESULTS.json`; standalone benchmark scripts requiring historical baselines were not rerun.

## Responsiveness and sizes

A 3,000-link fixture performed 30 synchronous mode switches, including forced inspector layout: **2.2 ms median, 3.7 ms p95, 4.5 ms maximum**. During switching there were **zero host-document queries, zero network requests and zero active/new workers**. Leaving Elements disconnected its page observers; closing Nous removed its UI and workers/observers. The measurement is a local Chromium sample, not an iPhone frame-rate or memory guarantee. Original scanner algorithms/caps remain unchanged; no new polling or remote service was introduced.

| Distribution | Before: full 2.4 | After: 2.5 | Difference |
| --- | ---: | ---: | ---: |
| Readable source | 484,940 B | 492,702 B | +7,762 B |
| Bookmarklet | 468,353 B | 475,911 B | +7,558 B |
| HTML preview, including both payloads | 970,262 B | 985,780 B | +15,518 B |
| Chrome/Orion ZIP | 149,917 B | 152,006 B | +2,089 B (1.4%) |
| Unsigned iOS IPA | 233,219 B | 235,387 B | +2,168 B (0.9%) |

The extension runtime is 493,353 bytes and byte-identical between Chromium and iOS. Source SHA-256: `dba4f182f84cbe3fa450da9cfe03a15846cbcb7fc2d506404b99517ff77770ee`. Chrome ZIP SHA-256: `7a5dd5eca597b47d697ff77cf958802297eee0313b97c4cc043a3b84bbdb4d62`; its adjacent `.sha256` file was verified.

## Native iOS package

[Successful Actions run](https://github.com/JellyFangThunderBucket/Nous/actions/runs/49155092016) · [Download Nous-unsigned-iOS](https://github.com/JellyFangThunderBucket/Nous/actions/runs/49155092016/artifacts/16692967716).

macOS-15 / Xcode 16.4 compiled and archived both arm64 iOS device executables. The validator confirmed `com.jellyfangthunderbucket.nous` and its embedded `com.jellyfangthunderbucket.nous.SafariExtension`, native point `com.apple.Safari.web-extension`, matching 2.5.0/build 1 versions, minimum iOS 15.4, local resources, source hash, ZIP integrity and unsigned/unprovisioned state. No browser permissions were added. Expected App Intents metadata warnings reflect the absence of an App Intents dependency.

The artifact ZIP is 232,035 bytes and contains `Nous.ipa`, `Nous.ipa.sha256` and `Nous-build.json`. IPA SHA-256: `03d3bcc52bd224d1663d4c74208729cc5fcff23b33d62908ba1ebe88d708aeb3`. Artifact ZIP digest: `47993a418c5f0b2672293e15d71b65a91f08fd7dab74c1d468a11b697721e727`. These checksums apply before signing. Artifact access requires repository permission and expires after 30 days; the workflow can rebuild it.

The IPA still requires compatible signing/provisioning of the app **and** embedded extension. [Signing and installation instructions](../../ios-safari/README.md) remain applicable.

## Visual checks and remaining limits

[Standard extraction](standard.png) · [Developer extraction](developer.png). Both use Nous's existing Dracula palette in these screenshots; the automated fixtures also exercise Light and Dark, the upper-right switch, 44px label target, keyboard access and short/narrow viewports. The compact placement preserves space for resources and inspection-history Back.

- A signed physical iPhone Safari/Orion run remains necessary for touch/keyboard/rotation, native menu/grants, CSP/worker fallback, media, clipboard and share/download behavior. Earlier 2.3 bookmarklet device results do not validate this 2.5 native or interface update.
- Preferences retain existing **per-website** storage scope. Private/denied storage can make them temporary; the interface reports failures. There is no new cross-site preference service.
- Modes change presentation. All existing inventory remains discoverable through All/search and all export/privacy behavior is retained; Developer is not a license or security boundary. No Pro tier, payments or subscriptions were implemented.

## Modified areas

`interface/` holds the catalog, mode lifecycle and responsive control styles. Root source/build markers integrate it into every distribution. Content, Elements, media and Workbench UI files add presentation annotations, safe suspension and preset selection; core algorithms remain intact. Native/web version metadata is 2.5.0 and the setup app explains the modes. Tests cover both profiles and preserve the existing full-interface regressions. Usage, architecture, changelog, generated packages and this verification record complete the update. No additional major tab, runtime dependency, backend or permission was introduced, and no merge/new 2.5 release was performed.
