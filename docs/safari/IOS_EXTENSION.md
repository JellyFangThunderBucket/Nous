# Native iOS Safari extension

Verified on 2026-12-12. This adds an iOS distribution of Nous 2.4, not a second inspector implementation. [Installation, signing and local build instructions](../../ios-safari/README.md).

## Download

The [verified macOS Actions run](https://github.com/JellyFangThunderBucket/Nous/actions/runs/48997211185) produced the [Nous-unsigned-iOS artifact](https://github.com/JellyFangThunderBucket/Nous/actions/runs/48997211185/artifacts/16625888200) from `e25d738c30c12ed5a0c4bc1e384621c592f55416`. The artifact contains `Nous.ipa`, `Nous.ipa.sha256` and `Nous-build.json`. Repository access/sign-in is required; artifacts expire after 30 days and can be rebuilt by the workflow.

| Verified property | Value |
| --- | --- |
| Runner / compiler | GitHub `macos-15`, Xcode 16.4 |
| App / embedded extension | arm64 iOS device executables; no simulator binaries |
| App identifier | `com.jellyfangthunderbucket.nous` |
| Extension identifier | `com.jellyfangthunderbucket.nous.SafariExtension` |
| Native extension point | `com.apple.Safari.web-extension` |
| Minimum deployment target | iOS/iPadOS 15.4 |
| Native / web version | 2.4.0; native build 1 |
| Signing / provisioning | None; subsequent signing is required |
| IPA size | 233,219 bytes |
| IPA SHA-256 | `078b5740413b1cbc3b2418593525917123d9455ddb861518d257acd8fc192713` |
| Artifact ZIP size | 229,972 bytes |

The IPA checksum applies before signing. The artifact ZIP has its own GitHub digest. Packaging checked executable platforms, identifiers, versions, extension configuration, resource presence, source hash, ZIP CRCs and absence of provisioning/signature files. Both native targets compiled and archived successfully; only expected App Intents metadata warnings were emitted because neither target uses App Intents. Synthetic packaging fixtures are tests, not delivered applications.

## Architecture and compatibility

- Discovery, capture, interpretation, classification, presentation, exports and persistence remain in the existing engine. `ios-safari/build.cjs` copies and verifies the exact Chromium wrapper and embedded source; it introduces no fork of those subsystems.
- A minimal SwiftUI containing app provides setup instructions. Its embedded `.appex` registers a Safari Web Extension and bundles the manifest, popup, engine, icons, notices and privacy manifest locally.
- A Manifest V3 action popup queries the active tab and injects `nous.js` after the user taps Nous. Only `activeTab` and `scripting` are requested. There are no automatic content scripts, background process, permanent host permissions, native messaging or additional runtime dependencies.
- Safari's Promise-based `browser` namespace is preferred; a compatible `chrome` namespace is accepted. A literal `world: 'MAIN'` avoids dependence on Safari's newer `ExecutionWorld` enum object. A single isolated-world retry is permitted only for an explicit unsupported-world argument error. Other failures remain visible and never cause an automatic second toggle.
- The current engine retains its touch layout, viewport/safe-area handling, themes, clipboard/download/storage/worker capability checks and feature-specific errors. The launcher uses 44px-minimum controls. No change to existing inspector density or workflow is introduced.
- No native store, capture synchronization or browser-boundary bypass is added. Collections and rules keep their existing per-site persistence and import/export paths. Safari permissions, CSP, CORS, protected pages, inaccessible frames and DRM continue to apply.

## Existing distributions and size

Compared against main `27ae40a`, a complete `node build.cjs` reproduced all existing distributions byte-for-byte. The build hook adds the iOS resource synchronization after the existing Chromium packaging step.

| Existing file | Before | After | Change |
| --- | ---: | ---: | ---: |
| `Nous_Source.js` | 484,940 B | 484,940 B | 0 B |
| `Nous_Bookmarklet.txt` | 468,353 B | 468,353 B | 0 B |
| `Nous_Preview.html` | 970,262 B | 970,262 B | 0 B |
| `chrome-extension/Nous-Chrome.zip` | 149,917 B | 149,917 B | 0 B |

The new local extension engine is 485,591 bytes, identical to `chrome-extension/nous.js`; no additional scanning, polling or runtime service was introduced. Native Safari launch latency, memory and frame rate have not been measured. Identical engine bytes establish preservation, not a performance guarantee for WebKit.

## Tests actually run

Commands and outcomes are preserved in [IOS_EXTENSION_RESULTS.json](IOS_EXTENSION_RESULTS.json). Local browser runs used Chromium 156.0.8078.79 on Linux, including 320/390px mobile/touch emulation. They are not physical Safari tests.

| Check | Result |
| --- | --- |
| Safari launcher, minimal manifest, local engine identity, MAIN/fallback, permissions, missing APIs, no double injection | 11 passed; Linux and macOS |
| IPA layout/modes, embedded extension, IDs, native extension point, simulator rejection, broad permissions, missing resources, symlinks, signing-material removal | 8 passed; Linux and macOS |
| Deterministic Xcode project / bundled engine validation | Passed |
| Actual Xcode iPhoneOS archive and unsigned IPA package/upload | Passed on macOS |
| Existing core and source/bookmarklet/preview entry-point interactions | Passed |
| Existing Chromium package/launcher and generated-engine browser fixtures | Passed |
| Elements browser fixtures, shared engine | 36 passed |
| Workbench browser integration, shared engine | 25 passed, including all six result export formats |
| Workbench core | 21 passed |
| Worker/CSP isolation, cancellation, bounds and injection/export safety | 17 passed |
| Capture Fidelity validation / shared-engine browser fixtures | 11 / 12 passed |
| Media resolution, shared engine | 30 passed |
| Focused video/font discovery | Passed |
| Dracula mobile / Peek contrast | 12 / 5 passed |
| Semantic workbench status styles | 24 passed |
| Legacy resource export privacy | 12 passed |
| Content/export/collection contracts, inspection history and Reveal | Passed |
| Historical Content / original resource preservation comparisons | Skipped: pre-2.0 / Nous 1.3 baselines unavailable |
| Current main source/bookmarklet/preview/Chrome byte comparison | Passed independently of the historical skips |

## Signed-device acceptance still required

No certificate, signing service or physical iPhone was used. Earlier bookmarklet Safari validation does not validate this new native container or Safari action. On a signed device:

1. Confirm both app and `.appex` survived signing; install/open Nous and enable it in Safari settings.
2. Confirm Nous appears beside other extensions in the Safari page menu, requests website access and opens/closes only the current page's inspector. Dismiss the launch panel if Safari leaves it visible.
3. Check Elements, resource Copy, Reveal, Sources and Peek; test native video playback before/after opening Peek and available font declarations.
4. Run the URL/GitHub/domain/numeric presets, a custom regex, CSS/XPath/JSONPath and a pipeline; check worker cancellation/CSP errors, rule persistence and collection round-trips.
5. Verify clipboard, every available export format/share/download path, selected/local-file sources, light/dark/Dracula, keyboard, zoom, rotation and a short viewport. Recheck restricted pages and denied website access produce clear errors.

Signing providers vary in embedded-extension support, profile limits and renewal/revocation behavior. An app that installs after its extension was removed or provisioned incorrectly will not appear in Safari. The minimum deployment setting and successful archive do not imply testing across every iOS version.

## Modified areas

`ios-safari/App` contains the SwiftUI shell/assets; `Extension` contains the native handler and local web resources; `Shared` contains the privacy manifest. The checked-in Xcode project/scheme, standard-library project generator, build adapter, archive script and IPA validator provide the dedicated target. The macOS Actions workflow builds/uploads it; two new test files cover launching and packaging. Root build/docs/changelog changes connect this target to the existing project. No existing inspector engine, bookmarklet, preview or Chromium distribution was edited.
