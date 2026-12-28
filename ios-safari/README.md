# Nous for iOS Safari

A minimal SwiftUI iOS app embeds a Manifest V3 Safari Web Extension. After signing/installing the app and enabling the extension, **Nous appears beside other Safari extensions in the page menu**. Tapping it launches the existing local inspector on the active HTTP/HTTPS webpage; tapping again toggles it closed. Nous 2.6.3 opens in Standard; its upper-right **Developer mode** switch reveals the complete toolset without changing the engine or saved data. Minimum iOS/iPadOS: **15.4**.

## Download and build

Published versions provide **[Nous.ipa directly under Releases](https://github.com/JellyFangThunderBucket/Nous/releases/latest)**, plus `Nous.ipa.sha256`; no enclosing artifact ZIP is needed. Verify the checksum before signing. Both native bundles still require compatible signing/provisioning.

GitHub Actions → **iOS Safari unsigned IPA** → successful run → **Artifacts → Nous-unsigned-iOS**. Extract the downloaded ZIP to get `Nous.ipa`, `Nous.ipa.sha256` and `Nous-build.json`. This is a device build, not an iOS Simulator app. Verify the checksum with `shasum -a 256 -c Nous.ipa.sha256` before signing; signing changes the IPA's checksum.

CI explicitly uses GitHub's `macos-15-intel` host pool because the `macos-15` label now selects ARM hosts and has encountered runner-allocation capacity failures. The Intel host still archives arm64 iPhoneOS binaries for both native bundles; signing, deployment targets and package validation are unchanged. A job cancelled before any steps run indicates a runner-allocation problem, not a compilation result.

On a Mac with Xcode, build the same unsigned package:

```sh
node build.cjs
./ios-safari/build-unsigned.sh
```

Output: `ios-safari/dist/Nous.ipa`. To sign in Xcode, open `ios-safari/Nous.xcodeproj`, scheme **Nous**, select your team for both targets and set `NOUS_BUNDLE_IDENTIFIER` to an available app identifier. No XcodeGen, CocoaPods, Swift package or backend is required. The checked-in project can be verified with `python3 ios-safari/generate-project.py --check`.

## Version-tag releases

The existing workflow still builds and uploads Actions artifacts for matching branch pushes and ordinary manual runs. Stable `vMAJOR.MINOR.PATCH` tags additionally compile the same app/extension and publish the actual `Nous.ipa` and checksum as release assets. Push the version tag after its matching app/extension version is on main; the tag must point into main history. The publisher verifies the native bundles, CRC, SHA-256, exact build commit and tagged engine hash before creating a draft, uploading/verifying both assets, then publishing. Existing published releases are not overwritten. Only the release job receives `contents: write`; ordinary builds retain read access. No signing credentials are added.

To publish an already compiled successful main build without rebuilding it: create its matching version tag, then run **iOS Safari unsigned IPA → Run workflow** with `release_run_id` set to that main run's numeric ID. Leave it empty for a normal build. The version comes from the compiled package; tag, run commit and engine hash must match exactly. The workflow downloads the Actions artifact internally but attaches its IPA/checksum individually to Releases. Both draft and published asset downloads are checked against the original checksum, and the direct release URLs are downloaded and verified. Reruns preserve matching published assets and fail on mismatches. Release notes use that version's existing changelog entry and retain signing instructions.

## Third-party signing and installation

**An unsigned IPA cannot install directly. Both the app and its embedded Safari extension require valid signing and provisioning.**

1. Download the Actions artifact and extract `Nous.ipa`.
2. Import it into a signing service or sideloading tool whose current version supports embedded Safari Web Extensions. Keep **Remove app extensions** (or similar) disabled.
3. Sign `PlugIns/NousSafariExtension.appex`, its nested libraries if any, then the containing app. Both bundles must use compatible profiles from the same Apple team. Install the signed result using the tool's normal device workflow.
4. Follow any iOS request to trust the developer/profile or enable Developer Mode; this depends on the signing method and iOS version.
5. Open **Nous** once. Enable it in **Settings → Apps → Safari → Extensions → Nous**. On iOS 17 and earlier, start at **Settings → Safari**.
6. Open a webpage in Safari, open its page menu and use **Manage Extensions** if needed, then tap **Nous**. Grant access to that website when Safari asks. If Safari keeps the launch panel visible, dismiss it to use the inspector.

Tools such as AltStore/SideStore, Sideloadly and signing services have different extension-support policies; support by every provider is not guaranteed. No Apple account, certificate, profile or secret is included in the repository or required by CI.

| Bundle | Default identifier |
| --- | --- |
| Containing app | `com.jellyfangthunderbucket.nous` |
| Safari extension | `com.jellyfangthunderbucket.nous.SafariExtension` |
| Extension point | `com.apple.Safari.web-extension` |

A signer may replace the identifiers, but must preserve the relationship `appID.SafariExtension`, update both profiles/entitlements consistently and sign nested code before the app. The Xcode build setting `NOUS_BUNDLE_IDENTIFIER` changes the prefix. There are no app groups or native messaging entitlements.

Free/development profiles may expire quickly and consume a separate App ID for the extension. Some services strip `.appex` bundles or cannot provision them: the app can then install without appearing in Safari. Certificate expiration/revocation can disable both bundles. Some signing methods require registered device IDs; others have separate eligibility/trust restrictions. None of these limits can be removed by an unsigned build. App Store/TestFlight distribution requires a separate properly signed submission and Apple Developer account/review.

Before/after signing, the IPA must retain `Payload/Nous.app/PlugIns/NousSafariExtension.appex`, its executable and `Info.plist`, and local manifest/engine/resources. Packaging verifies matching identifiers/versions, the Safari entry point, arm64 iOS device executables, local assets and engine hash. It strips signatures/profiles from a staging copy, preserves executable modes and verifies ZIP CRCs.

## Preserved features and boundaries

The extension embeds **the identical tested engine** as Chromium, including live Elements editing, pseudo-element inspection, Content/captures/collections, Extract/regex/CSS/JSONPath/XPath, presets/pipelines, all export formats, media/fonts/resources, Peek, Sources, Reveal, history and all themes. Bookmarklet, HTML preview, Chromium and Orion builds retain their installation paths and use the same updated engine.

Standard and Developer are interface profiles, with every existing capability still bundled. The mode uses existing per-site preferences; [mode usage and limits](../docs/interface/MODES.md) cover interface profiles; [Live Workspace usage](../docs/workspace/USAGE.md) and its [2.6 verification report](../docs/workspace/REPORT.md) cover the new editor. The [2.5 report](../docs/interface/REPORT.md) remains a historical checkpoint. The earlier native-container [build report](../docs/safari/IOS_EXTENSION.md) remains a historical 2.4 checkpoint.

Only `activeTab`, `scripting` and `storage` are requested. A bundled non-persistent background script serializes private rule-library writes. No permanent host access, automatic content scripts, native messaging, remote code, dependency or server is added. The native app only explains setup and does not inspect webpages or copy browsing data into native storage.

Safari's launcher uses Promise-based `browser.*` (or compatible `chrome.*`) and injects the bundled engine into `ISOLATED`. Only an explicit unsupported-world argument error permits one retry using Safari's default isolated context; permission/execution/unconfirmed-result failures never trigger an automatic second toggle. The private rule library is never passed to MAIN. A separate bounded MAIN collector preserves page-defined player references where that browser API is available. See [global rule storage, migration and fallback boundaries](../docs/workbench/GLOBAL_LIBRARY.md).

The original engine's feature detection handles clipboard, downloads/share sheets, Blob URLs, media, storage, frames and terminable regex workers. Site CSP may still block workers/media/previews. Safari-protected pages, closed roots, inaccessible frames, CORS, authentication and DRM are not bypassed. Captures/preferences remain per-site and may be unavailable/ephemeral in private browsing; collection exports remain the cross-site transfer mechanism.

A successful Xcode archive establishes packaging/compilation, not physical Safari behavior. Native-menu registration, permission prompts, popup dismissal, workers/CSP, file exports/share, clipboard, media and touch/keyboard/zoom still need a signed iPhone check. The [build report](../docs/safari/IOS_EXTENSION.md) records actual verification.

## Source layout

- `App/`: minimal SwiftUI setup app and icon assets.
- `Extension/`: Safari's native request-handler entry point and local web resources.
- `Shared/PrivacyInfo.xcprivacy`: no tracking/transmitted data or native required-reason API calls; the shell uses none.
- `build.cjs`: shares/verifies the existing generated engine, notices and hash.
- `generate-project.py`: optional deterministic project/scheme generator, standard-library only.
- `build-unsigned.sh`: Xcode iPhoneOS archive without signing credentials.
- `package.py`: validated unsigned device IPA; simulator products are rejected.
- `.github/workflows/ios-safari.yml`: macOS/Xcode build and downloadable artifact.

References: [Apple: creating a Safari Web Extension](https://developer.apple.com/documentation/safariservices/creating-a-safari-web-extension), [running it](https://developer.apple.com/documentation/safariservices/running-your-safari-web-extension), [packaging](https://developer.apple.com/documentation/safariservices/packaging-a-web-extension-for-safari), [Safari scripting compatibility](https://github.com/mdn/browser-compat-data/blob/main/webextensions/api/scripting.json). The macOS-only Safari app-extension point is intentionally not used.
