# Nous 2.6.4 — Global extraction library verification

Implementation branch: `codex/global-rule-library`, based on main `98538c2`. The installable engine and distributions are built from `532e9ba`; subsequent documentation commits do not change those bytes. This is a review build, not a published release.

## What changed

Custom rules and pipelines now use the extension's local storage in Safari, Chromium/Orion and Firefox builds. The same library loads across websites and synchronizes open instances through browser storage events. A serialized, versioned repository validates every update, preserves all supported configuration properties and rejects conflicting stale edits instead of silently replacing someone else's changes. Built-in definitions are immutable; editing one saves a custom copy. Existing v1 JSON configuration interchange is preserved.

The existing Extract interface is reused inside an extension-origin frame. This protects the editor, its keyboard events and library from inspected-site scripts. Source snapshots, Peek and explicit Content saves use private runtime messages to the existing page inspector. A bundled static worker preserves terminable regex execution under MV3 policy. A bounded read-only page-world collector preserves pre-play player-configuration discovery. It receives no rule data.

Encountered site-local libraries migrate after validation and semantic deduplication. Distinct conflicting legacy IDs are preserved under deterministic new IDs. Unchanged old copies are removed only after acknowledgement; failures retain the original and explain why. Migration receipts prevent unchanged configurations from resurrecting previously deleted migrated rules. See [storage architecture, boundaries and limits](GLOBAL_LIBRARY.md).

## Verification

The final local sweep ran **70 non-benchmark regression scripts: 69 passed, 1 policy skip, 0 failures**. It includes all executable `tests/*.cjs` and `tests/*.py` suites except the shared `developer-interface.cjs` helper, benchmark scripts and the real-extension acceptance test run separately. The skipped local installed-extension suite is blocked by administrator policy; the real global-library acceptance runs successfully in CI. Exact script results are retained in [GLOBAL_LIBRARY_TEST_RUNS.json](GLOBAL_LIBRARY_TEST_RUNS.json).

The repository suite passes **16 global-library scenarios**, covering immutable built-ins, complete property round-trips, concurrent creates, stale replacements/deletions, import conflicts, migration deduplication/receipts, corrupted storage, quota failures, restart persistence, synchronization, acknowledgement-only removal and bookmarklet fallback.

The real-extension acceptance test uses a persistent Chromium profile, distinct HTTP domains, a separate native browser window and a browser close/relaunch. It checks private editor/storage/keyboard isolation, bundled-worker extraction, rule and pipeline synchronization, configuration file import/export, migration and original Content saves. CDP is the external test driver; it is not exposed by Nous to websites. The managed local Chromium installation blocks unpacked extensions, so this test must run on CI's test browser; no administrator policy is overridden.

The protected-document integration test separately uses stubbed extension APIs with a strict self-only script policy. Its functional checks are not represented as proof of real extension isolation.

[Actions run 52365454705](https://github.com/JellyFangThunderBucket/Nous/actions/runs/52365454705) succeeded for code commit `532e9ba`:

- **14 real installed-extension acceptance checks passed**, including the saved video rule executing in its bundled terminable worker, separate domains/windows, browser restart, live rule/pipeline changes, page DOM/storage/message/keyboard isolation, legacy migration, JSON import/export and original Content capture saves. Browser: Chromium 151.0.7922.34, Playwright 1.62.1, persistent on-disk test profile.
- Existing distribution integration checks passed in Chromium 159.0.8154.58, Firefox 153.0 and Playwright WebKit. Original bookmarklet, audit/learning, video download and worker/safety tests passed. Firefox manifest/package lint has **0 errors, 16 warnings**, principally static warnings about existing/shared dynamic HTML construction; it is not warning-free or Mozilla store approval. Untrusted result values remain text/escaped HTML and the safety regressions passed.
- Android release/debug builds and API-35 emulator smoke test passed: native toolbar, injection, Developer mode, worker extraction, capture persistence and close/relaunch. WebView 124.0.6367.219. This native WebView still uses the documented site-local rule fallback.
- Unsigned iOS arm64 archive/package validation passed. Release publishing was skipped intentionally because this is an untagged feature branch.

Review downloads (Actions artifacts require GitHub access and expire after 30 days):

- [Chromium ZIP, unsigned Firefox XPI and bookmarklets](https://github.com/JellyFangThunderBucket/Nous/actions/runs/52365454705/artifacts/18079308046)
- [Unsigned Nous.ipa and its checksum/build report](https://github.com/JellyFangThunderBucket/Nous/actions/runs/52365454705/artifacts/18078398208)
- [Android APKs and emulator validation](https://github.com/JellyFangThunderBucket/Nous/actions/runs/52365454705/artifacts/18078423270)

## Packages

Compared with the checked-in main baseline `98538c2`, exact byte counts are:

| Distribution | Before | After | Change |
| --- | ---: | ---: | ---: |
| Safari bookmarklet | 582,975 | 595,669 | +12,694 (+2.18%) |
| Universal bookmarklet | 827,002 | 844,508 | +17,506 (+2.12%) |
| HTML preview | 2,030,353 | 2,073,446 | +43,093 (+2.12%) |
| Chromium ZIP | 182,435 | 281,604 | +99,169 (+54.36%) |
| Unsigned Firefox XPI | 182,981 | 282,049 | +99,068 (+54.14%) |

The extension packages include a private document, stylesheet and worker generated from existing modules. Their extra bundled copies establish the required origin boundary; they add no runtime dependencies or network service. The common generated source grows from 601,446 to 614,266 bytes (+2.13%). No general speedup or physical-device performance claim is made. Synchronization is event-driven; there is no new polling loop or persistent background connection. Existing source/result/configuration limits, worker cancellation and timeout behavior remain in force.

SHA-256:

```text
1b65b0d2bb7d93f9c4ae0cc939d44265612e1099936995608313b69d7315791e  Nous_Source.js
2504414897eee1ce533bce54c87c0e6adfbb8f06f4b31f41f846513e4a802abd  Nous_Bookmarklet.txt
f9e5ce0e2eaac38a5e18176bf8497fdc6637b7235d3f0efc5097a13d53f6584a  Nous_Universal_Bookmarklet.txt
1ccc4c6a6eb5b2b44e7d5d9f56f4a0b5b6abb9ff897352a65432fbe4f22865dd  Nous-Chrome.zip
120af20c72707e5ed104f1df9d7191fd10544acd2498a3476a32802a18e0211f  Nous-Firefox-unsigned.xpi
011578b844266d0fe5242ef7cff2991de8215064c45a36353ca21ebfbf4446e5  Nous.ipa
```

The unsigned arm64 iOS app and embedded Safari extension compiled on macOS with Xcode 16.4 / iPhoneOS 18.5 SDK. IPA size is 365,671 bytes; the enclosing Actions artifact is a different ZIP with a different checksum. Packaging verifies the app/extension identifiers, local resources, version, source hash, device architectures and unsigned state.

## Install or update

1. Export an existing rule configuration as a backup. Keep the same extension identity and browser profile when updating; uninstalling an extension or clearing its data can erase its library.
2. Chromium/Orion: extract the updated Chromium package into the same unpacked-extension directory, then Reload the existing installation. Other installers keep their existing installation process. Safari: download the unsigned IPA artifact, extract `Nous.ipa`, sign both the app and embedded `.appex` using the same identity as the existing installation, install, then enable Nous in Safari. [Signing requirements](../../ios-safari/README.md) still apply. Firefox: use the existing temporary development installation or a Mozilla-signed XPI; the unsigned package is not a normal permanent Firefox add-on.
3. Reload previously inspected pages once after updating the extension, launch Nous and open Extract. Confirm **Global · extension library**. Create and save a rule or pipeline, then open Nous on another website: the library is available there without importing it.
4. Visit websites with older saved rules to migrate their configurations. Open instances synchronize saved changes; unsaved editor drafts remain intact. Configuration export/import remains available for backups and separate browser installations.

## Compatibility and remaining limits

- Real installed-extension acceptance is automated on Chromium. Firefox and WebKit engine runs, manifest linting and native compilation provide additional coverage; they do not establish physical Firefox Android, Orion iOS or signed Safari extension behavior. Recheck cross-domain/window/restart persistence, keyboard/clipboard/export behavior and live synchronization on those devices.
- A site may block embedded extension frames. Nous provides an explicit **Open private Extract** fallback to an extension page, keeping rules private. Protected pages and inaccessible frames retain normal browser restrictions.
- Browser profiles, browsers, devices and private-browsing storage partitions are separate. There is no cloud sync. Updates must retain the extension identity to retain its storage.
- Bookmarklets, HTML preview and the standalone native Android WebView have no trusted WebExtension storage boundary. They retain an honestly labeled site-local or session-only fallback; website scripts can read site-local storage. Use configuration import/export to transfer definitions. Firefox Android's WebExtension uses the global repository.
- Content captures, Notes and preferences keep their existing per-site storage. Explicitly saving extraction results to Content intentionally saves associated rule/provenance metadata with those records. This change centralizes the rule/pipeline library, not all Nous data.
- The only additional browser permission is `storage`. No permanent host access, automatic content script, tracking, external transmission, backend, arbitrary code evaluation or new dependency is introduced.

## Modified source areas

- `workbench/`: versioned repository, persistence facade, immutable presets, async UI saves, storage indicator and private-frame host integration.
- `extension/`: shared isolated transport/background repository, bounded page evidence and trusted Extract document bootstrap.
- `Nous_Source.js`, `build.cjs`, browser build/package scripts and generated distributions: integrate the same engine and generated protected resources.
- Safari Xcode resources/validators and Android generated assets; Android activity configuration/test paint readiness preserve its existing WebView across configuration changes and make native smoke failures diagnosable.
- Tests: repository, protected-document integration and real installed-extension acceptance, plus narrow existing harness/version/package assertions.
- README, platform usage notes, changelog and this report: scope, migration, installation and compatibility boundaries.
