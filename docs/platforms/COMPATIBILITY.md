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

Native Android compilation/emulator and final artifact details are recorded below after the completed build.

## Installation and behavior still requiring checks

No new physical Safari, Orion, Firefox Android or native Android device validation is claimed. Existing device reports for earlier Safari builds remain historical evidence, not certification of the new packages.

Check Android system file pickers/providers, clipboard, keyboard/insets, back/fullscreen media, accessibility, large transfers and login-dependent sites on a device. The WebView app has its own website sessions and origin-local collections. It does not import other browsers' cookies. HTTP downloads deliberately omit authentication headers; local Blob/data saves are bounded to 16 MiB and may leave a partial chosen file if cancelled.

Firefox stable desktop/Android requires Mozilla-signed extensions. The generated unsigned XPI is for development. Mozilla unlisted signing/review and owner-key Android signing have not been exercised without repository credentials. Debug APKs use an ephemeral development key and separate app ID; export saved collections before replacing an incompatible debug install.

The universal bookmarklet is 827,002 bytes versus 582,975 bytes for the retained Safari-tested transport. Full URL encoding improves transport predictability but increases length; browser bookmark limits, CSP, protected pages and mobile bookmark-launch UI remain limitations. No automatic network loader or additional permissions are used to work around those limits.

Documentation: [platform installation](../../platforms/README.md), [Firefox](../../firefox-extension/README.md), [Android](../../android/README.md).
