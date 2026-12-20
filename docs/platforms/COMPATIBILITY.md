# Additional distributions: compatibility record

Base: main `378a351`. The shared engine, original bookmarklet, Chromium runtime/ZIP and Safari runtime are byte-identical to that base. See [BUILD-REPORT.json](BUILD-REPORT.json) for hashes and five-run local build timings (median 0.1266 s before, 0.1379 s after; noisy Cloud wall time, not phone performance). No additional engine scanning work or runtime dependencies are introduced.

## Automated checks actually run

- Chromium 159.0.8154.58, desktop Firefox 153.0 and WebKit 26.5 in Actions: **12 checks each (36 total)** across the universal bookmarklet, Firefox runtime and Android runtime. Real `javascript:` activation, no discovery requests, pre-play media/font discovery, complete signed-URL Copy, worker extraction with three results, per-origin preference persistence and close cleanup. Narrow desktop viewport; Firefox Android is not emulated by this test.
- Firefox Promise-API launcher unit checks: confirmed open/close, one MAIN-world injection, protected pages/missing tab, permission/unconfirmed failures and explicit retry.
- Mozilla `web-ext` 10.10.0 lint: **0 errors, 0 notices, 15 warnings** for existing shared-engine dynamic `innerHTML` assignments. These include static interface/icon templates and inert parsing/editing paths. The warnings remain visible in CI; lint success does not mean Mozilla has reviewed or signed this add-on. The existing untrusted-content and export safety regressions remain enabled.
- Android adapter in Chromium: exact-origin port handshake, actual streamed Blob bytes, 64 KiB chunk bounds, data exports, unchanged signed HTTP URL, oversized-data rejection, close cleanup. This verifies the JavaScript adapter, not Android's document picker or file providers.
- Eight synthetic package/release regressions: checksum/asset corruption, mismatched source/IPA reports, wrong lengths, non-APK rejection and incomplete signing configuration. Synthetic ZIPs in these tests are explicitly not represented as compiled APKs.
- Existing scanner/core, content exports, Workbench core (21 scenarios), interface catalog, Chromium launcher, Safari launcher (11 checks), iOS native packaging (8 tests), and iOS release provenance (20 tests) pass.
- Existing browser regressions: bookmarklet URL navigation (11), source audit/Compare/Learn (8), video downloads (10), worker/CSP/export safety (17), plus Chromium wrapper and Safari-wrapper Compare/Audit/Learn checks. These cover literal secret display locally and continued redaction in structured exports.
- Existing content-engine (26), Content UI (54) and Elements (36) browser scenarios also pass in Chromium mobile/desktop emulation.
- The existing `tests/entrypoints.cjs` mock test fails because its mock element lacks `prepend`. Reproduced with the unchanged main engine from `378a351`; it is a pre-existing test-harness issue. Real browser integration tests above pass. No claim that every historical test was run or passed.

## Native build and artifacts

[Successful Actions run 50645999741](https://github.com/JellyFangThunderBucket/Nous/actions/runs/50645999741), source commit `7d2a3df`: all three build jobs passed. Release publication was intentionally skipped on this feature branch.

- Android 35 x86_64 emulator, WebView **124.0.6367.219**: native toolbar injection, correlated native save-channel handshake, Developer mode, real worker extraction (three URL results), capture persistence through close/relaunch. An actual emulator screenshot is included in the Android artifact. System document-picker interactions and physical-device behavior were not exercised.
- Initial test failures exposed an `about:blank` synthetic-fixture URL and a page-readiness race; the fixture now uses an intercepted HTTPS document and waits for both the initial app window/page and the fixture load. A final cold-start rerun also passed after that synchronization. A subsequent check confirmed Android native messages have an opaque origin; the adapter handles that with exact-origin native delivery and a per-launch handshake nonce. These failures were resolved before delivery.
- Xcode/macOS built and validated the existing unsigned iOS IPA successfully; its signing requirements are unchanged.

| Package | Bytes | SHA-256 |
| --- | ---: | --- |
| Firefox unsigned XPI | 182,981 | `02aab02aae998e4de6896ccfc30691a6e01a64658a379395d2cb7aec50e20795` |
| Android unsigned release APK | 208,951 | `0a322879d8a7b905abeb98b9c36481515a8b4a7075dcb782fbad48d07bad4d20` |
| Android debug APK | 254,196 | `f3f91c5efe3c253dd6044ed14fbc339e37c963a089c4ac44a20766e2fe5c4e9b` |
| Chromium ZIP (unchanged) | 182,435 | `3fdf2f4d981d54bfc29aa1e725e36eb9d447d8fad1989a8456dcd65e5ad96ae9` |

All APKs passed ZIP CRC, embedded-asset identity, actual binary package/version/permission checks and expected signature-state checks. Owner signing was not configured. The debug signature is development-only; unsigned release APKs need a keystore signature to install. The unsigned XPI needs Mozilla signing for normal Firefox installation.

Download and unzip the Actions artifact containers (30-day retention): [Android APKs/checksums/screenshot](https://github.com/JellyFangThunderBucket/Nous/actions/runs/50645999741/artifacts/17373704729), [Firefox/Chrome/bookmarklets/checksums](https://github.com/JellyFangThunderBucket/Nous/actions/runs/50645999741/artifacts/17374471130), [unsigned iOS IPA](https://github.com/JellyFangThunderBucket/Nous/actions/runs/50645999741/artifacts/17374550551). The workflow attaches the actual package files directly on future matching version tags; that live release upload was not invoked for this branch.

## Installation and behavior still requiring checks

No new physical Safari, Orion, Firefox Android or native Android device validation is claimed. Existing device reports for earlier Safari builds remain historical evidence, not certification of the new packages.

Check Android system file pickers/providers, clipboard, keyboard/insets, back/fullscreen media, accessibility, large transfers and login-dependent sites on a device. The WebView app has its own website sessions and origin-local collections. It does not import other browsers' cookies. HTTP downloads deliberately omit authentication headers; local Blob/data saves are bounded to 16 MiB and may leave a partial chosen file if cancelled.

Firefox stable desktop/Android requires Mozilla-signed extensions. The generated unsigned XPI is for development. Mozilla unlisted signing/review and owner-key Android signing have not been exercised without repository credentials. Debug APKs use an ephemeral development key and separate app ID; export saved collections before replacing an incompatible debug install.

The universal bookmarklet is 827,002 bytes versus 582,975 bytes for the retained Safari-tested transport. Full URL encoding improves transport predictability but increases length; browser bookmark limits, CSP, protected pages and mobile bookmark-launch UI remain limitations. No automatic network loader or additional permissions are used to work around those limits.

Documentation: [platform installation](../../platforms/README.md), [Firefox](../../firefox-extension/README.md), [Android](../../android/README.md).
