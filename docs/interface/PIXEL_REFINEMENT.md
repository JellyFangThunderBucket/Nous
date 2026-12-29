# Pixel refinement — Nous 2.6.6

Choose **Settings → Theme → Pixel**, then open **Extract**. Pixel now uses forest primary actions, sage navigation/toolbars, pale green alternate rows, butter refresh/utilities and muted rose export controls. Cream/plum remain the base; lavender is retained in brand chrome and technical section headings. Other themes keep their existing CSS. [Exact palette and design rules](PIXEL_THEME_SPEC.md). [Paste-ready prompt for another chat](PIXEL_HANDOFF_PROMPT.md).

## Extract diagnosis and correction

The supplied Safari screenshots show a Pixel/Developer outer inspector with an unthemed, Standard-mode protected Extract document. Extract intentionally runs in an extension-origin document to keep custom rules and keyboard events private. Its initial context and subsequent runtime notifications were separate: a missed view notification could leave the initial theme/mode in place.

A controlled reproduction suppresses those broadcasts, changes the parent context and emits a revision hint. Before the correction, the private document times out waiting for the new theme/mode. Afterward it reads the authoritative context and updates. This reproduces the stale-state failure class; it does not establish which Safari delivery/cache behavior caused the original device screenshot.

The existing authenticated broadcast remains the fast path. On actual appearance/mode changes the host also replaces the iframe's fragment with an identity-preserving numeric revision. The child treats it only as a hint and requests current context with its original authenticated identity. Focus, return-to-visible and system-appearance events recover missed updates too; resize recovery is limited to active Focus Editor sessions. Requests are coalesced, stale responses ignored and listeners/frames cleaned up. There is no polling, iframe reconstruction, new permission, page-readable configuration or relaxation of sender validation. Unsaved fields and result state remain mounted.

The private HTML URL includes the extension version; bundled local CSS/JavaScript URLs carry the shared-source fingerprint. The external private-page fallback retains exact extension origin/path validation while accepting the version query. Native/extension versions are 2.6.6; identifiers and signing requirements stay the same.

## Visual review

Synthetic local fixtures, Chromium 156, 390×844 mobile/touch viewport. These screenshots do not show a physical iPhone keyboard. The shared source screenshots illustrate palette changes; the isolated private-frame screenshots demonstrate its own styled document separately.

| Content before | Content after |
| --- | --- |
| ![Original lavender Content](pixel/refinement/before-content.png) | ![Green and cream Content](pixel/refinement/after-content.png) |

| Extract before | Extract after |
| --- | --- |
| ![Original shared Extract palette](pixel/refinement/before-extract.png) | ![Refined shared Extract palette](pixel/refinement/after-extract.png) |

| Protected Extract: Standard | Protected Extract: Developer |
| --- | --- |
| ![Private Standard Extract](pixel/refinement/pixel-private-standard.png) | ![Private Developer Extract](pixel/refinement/pixel-private-developer.png) |

Also reviewed: [Elements](pixel/refinement/after-elements.png), [Sources](pixel/refinement/after-sources.png), [Notes](pixel/refinement/after-notes.png), [Focus Editor](pixel/refinement/after-focus.png). [Fixture review metadata](pixel/refinement/visual-review.json). No page or rule content was used beyond synthetic fixtures.

The same role-based colors continue through [Settings](pixel/refinement/pixel-settings.png), [Quick actions](pixel/refinement/pixel-commands.png) and [compact Peek](pixel/refinement/pixel-peek.png).

## Verification and packages

Implementation checkpoint: `3906d65645f5c99f089c10184381c14e422db7d3`. Test-only follow-ups: `a8d46ef`, `c3b8b9b`. Shared-source SHA-256: `e7ca0af6ee78765a3767b5ae75fd328ebbd3607e12ce37a4e86f5a7c22fba8ea`.

Focused executed checks include the missed-notification recovery with Pixel and mobile Focus Editor, private worker extraction, global rule save, host CSS snapshot extraction, Content save/JSON export, strict private URL routing and local-asset fingerprints.

The local sweep completed **73 passing scripts, one managed-browser policy skip and zero failures** across 74 scripts. [Per-script results](pixel/refinement/local-tests.json). **18 Pixel scenarios passed in Chromium**, including exact functional color roles and WCAG 4.5:1 text contrast on tested action/utility/export/section surfaces and semantic statuses. [Scenario inventory](pixel/refinement/chromium-checks.json). The installed-extension check runs separately in CI because this machine's administrator blocks unpacked extension installation; that policy was not changed.

[Final successful CI run 52543442311](https://github.com/JellyFangThunderBucket/Nous/actions/runs/52543442311), tested commit `c3b8b9bcaaca80c6a03a0af47e186da882a62eb5`, matches the source hash above. [Browser scenario results](pixel/refinement/engine-checks.json), [artifact metadata/digests](pixel/refinement/ci-artifacts.json):

- **18 Pixel scenarios passed in each of Chromium, Firefox and WebKit.** These include both modes at 320/430px, readable controls/statuses, command search/focus behavior, native select preservation, busy/reduced-motion lifecycle, compact Peek and font/CSP/teardown fallbacks.
- **16 real installed Chromium extension scenarios passed**, including theme/mode synchronization in the private frame, same original field node, unsaved draft preservation, unchanged Back-history length, rule privacy, cross-domain/window storage, migration, worker execution, Content saves and browser restart persistence.
- **23 Focus Editor scenarios passed** across source/bookmarklet/preview/Chromium/Safari entry points in Chromium, plus source in Firefox and WebKit. Existing compact Peek, distribution, worker-safety, source-audit, video-download and package checks passed in the same run.
- Native Xcode archive/IPA validation passed. Preserved Android packaging and emulator WebView smoke checks passed (toolbar injection, three URL results, saved captures and close/relaunch); no physical Android certification is implied. The version-release publisher was correctly skipped for this feature branch.

Early CI attempts exposed two errors in the new installed-extension test setup: toggling an already-open panel closed and targeting parent Settings through the child actor. Test-only corrections precede the successful final run. The production engine/source hash did not change during these corrections.

| Build | Before bytes | After bytes | Change |
| --- | ---: | ---: | ---: |
| Shared source | 677,290 | 679,425 | +2,135 |
| Safari bookmarklet | 657,947 | 660,066 | +2,119 |
| Universal bookmarklet | 925,880 | 928,647 | +2,767 |
| HTML preview | 2,280,739 | 2,287,777 | +7,038 |
| Chromium ZIP | 328,923 | 330,253 | +1,330 |
| Firefox XPI | 329,373 | 330,703 | +1,330 |
| Unsigned Safari IPA | 413,045 | 414,373 | +1,328 |

Baseline: main `d0c7f71`, merged PR41, with engine/package bytes matching the original verified Pixel build. [Sizes and checksums](pixel/refinement/packages.json). Existing package scripts regenerate the bookmarklets, preview and shared Chromium, Safari, Firefox and Android resources. Browser archives are rebuilt; the native Actions jobs compile the IPA/APK. No additional font/art bytes, dependency or idle polling is introduced. No new physical-device performance benchmark is claimed.

## Safari review and limits

[Download the unsigned Safari review artifact](https://github.com/JellyFangThunderBucket/Nous/actions/runs/52543442311/artifacts/18153119949). Extract `Nous.ipa` from the Actions download and sign **both the app and embedded Safari extension**, as described in [Safari installation/signing](../../ios-safari/README.md). Update using the same bundle identifiers/signing identity to preserve extension storage. Do not uninstall to update without exporting data. This branch is for review; no release or merge is automatic.

IPA SHA-256: `a32d521a72826031728e8c9d86c70be26537207988d4f34bae17f7c11e71950a`. [Native build metadata](pixel/refinement/ci-build.json). The successful Xcode job verified archive integrity, arm64 iOS device binaries, app/extension identifiers, versions, permissions and the bundled source hash. This environment cannot download the native binary redirect; verification here uses the successful native packaging logs and matching GitHub artifact metadata, not a claimed local IPA inspection. Artifact access requires GitHub access and expires after 30 days. No release asset was published.

Physical iPhone Safari validation remains pending. Desktop WebKit, touch emulation and native compilation do not certify Safari runtime message delivery, OS caches, keyboard animations/dismissal, selection, native menus, browser chrome or signing. Restricted pages may block the protected iframe; the existing **Open private Extract** fallback remains available. A browser that denies the same-document cross-origin replacement keeps authenticated broadcasts and focus/visibility recovery; no access restriction is bypassed. Data-font/image restrictions retain readable fallback typography/surfaces without fetching replacements.

On the updated signed Safari extension, select Pixel; switch Standard/Developer with Extract open; check that its controls match the outer interface and unsaved rule text survives. Try Run, result copying/export, a long regex, Focus Editor Done/Cancel/native dismissal/rotation, Content, Peek, Notes and returning to Light/Dark/Dracula. Confirm no extra Back-history entries or unexpected webpage scrolling.

## Modified source areas

- `themes/pixel.css`: scoped color roles, controls and alternate rows.
- `workbench/private-host.js`, `extension/workbench-frame.js`: authoritative view context and event-driven recovery.
- `extension/background.js`, `chrome-extension/build.cjs`: strict versioned private-page routing and asset fingerprints.
- Version metadata, generated distributions and existing export version metadata: 2.6.6.
- Regression tests/workflow, README/changelog, this report, screenshots, theme specification and handoff prompt.
