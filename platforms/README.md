# Additional distributions

All targets consume the existing `Nous_Source.js` engine. Firefox and Android copy the byte-identical Chromium wrapper; Safari remains unchanged. Platform-specific launch, signing and download handling live outside the engine.

- [Firefox desktop / Android](../firefox-extension/README.md): MV3, `activeTab` + `scripting`, desktop 140+ / Android 142+. Normal installation requires a Mozilla-signed XPI. Unsigned packages are development artifacts.
- [Native Android browser](../android/README.md): Android 10+, current System WebView; one native toolbar and the same inspector. Release APKs require owner signing. Debug APKs use a separate app ID.
- [Universal bookmarklet](../Nous_Universal_Bookmarklet.txt): fully encoded, single-file alternative. The existing [Safari-tested bookmarklet](../Nous_Bookmarklet.txt) remains available unchanged.

## Bookmarklet installation

1. Create an ordinary bookmark, then edit its URL to the **entire** contents of the chosen `.txt` file, starting with `javascript:`. Do not use the GitHub file-view URL. The HTML preview includes separate copy controls for the original and universal variants.
2. Open a normal HTTP/HTTPS webpage and launch the saved bookmark. On Chrome Android, type the bookmark name in the address bar and choose the bookmark suggestion; opening the bookmarks screen may instead navigate. Browser launcher behavior varies.
3. Nous opens on the current document. Launch again or tap Close to dismiss it. If the address bar becomes blank, check that the saved URL still begins with `javascript:` and was not truncated.

The universal transport percent-encodes Unicode, reserved characters and whitespace and has an explicit `void` completion to prevent document replacement. It is not a remote loader, and makes no compatibility promise for browser bookmark storage limits, stripped `javascript:` prefixes, CSP restrictions, browser-internal pages, PDF viewers or extension stores. Firefox Android bookmarklet launching and physical Safari storage of this larger variant remain unverified. Native extensions are preferable when browser bookmark limits prevent installation.

## Automation and release assets

The iOS workflow calls `distribution-builds.yml` separately for browser packages and Android. Version tags publish Safari, browser and Android assets independently after each platform's own validation; Android failures do not suppress a verified IPA and cannot publish APKs. Shared release-safety regressions also gate every publisher. The Actions **Platform readiness** table reports which platforms passed and published. Existing assets are compared before any upload, different bytes are never overwritten, and downloads/checksum sidecars are verified after upload. An optional `release_run_id` reuses only eligible main/tag artifacts; **verify_only** performs a read-only audit first. See [release reliability](../docs/releases/RELIABILITY.md).

Optional unlisted Mozilla signing on version tags uses `AMO_JWT_ISSUER` / `AMO_JWT_SECRET`. Signing/review can fail or remain pending; without credentials the unsigned XPI is explicitly named. Optional stable Android signing is documented separately. The unsigned IPA still requires signing **both** the app and embedded Safari extension; its existing workflow is preserved.

Actions artifacts are download containers; unzip them to obtain the actual packages. On releases, download the actual `.apk`, `.xpi` or `.ipa`, not a renamed artifact ZIP. Firefox unsigned and Android unsigned release artifacts do not become installable just by changing their filename.

## Verification scope

`tests/distributions.cjs` checks shared-engine identity, manifest permissions, bookmarklet transport, native messaging boundaries and generated asset hashes. `tests/distributions-browser.cjs` tests real javascript-URL activation, pre-play video/font discovery, exact signed URL copy, worker extraction, close/relaunch and per-origin preferences in Chromium and desktop Firefox at a narrow viewport. This does not emulate Firefox Android. WebKit is also tested as a desktop engine, independently of physical Safari bookmark storage.

Android instrumentation runs the bundled engine in an actual emulator WebView and checks the native button, Standard/Developer launch, worker extraction, close and relaunch. No physical Android, Firefox Android, new Safari universal-bookmarklet or Mozilla-approved signed install is claimed unless separately recorded in the compatibility report.

Measured build sizes, browser versions, test results and remaining checks: [compatibility record](../docs/platforms/COMPATIBILITY.md).
