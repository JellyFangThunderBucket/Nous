# Nous 2.6.2 — Peek and interface polish

Built on PR #29 / 2.6.1 (`55b0500`). No engine, permission or saved-data schema changes.

While Peek is open, tap the small chevron in the main header to hide or restore the website/Developer controls, action toolbar, tabs/Settings, search and section heading together. The resource list gets the space. Its existing rows, category, search, selection and scroll survive; tap another resource to update Peek without expanding the controls. Both panels retain their scrolling and resize handles. Closing Peek restores the normal controls; the next Peek starts expanded. This temporary collapse preference is not saved.

Elements search, pencil, eye, detail/options and picker now reflect their independent open/pressed states. Notes rename and window controls follow the same convention. Single-action toolbar/copy/Open controls show a brief 150ms accent press with a thin inset outline, then clear; touch hover cannot impersonate a persistent toggle. Existing tab, checkbox and switch state behavior remains in place. ARIA expanded/pressed values track the corresponding controls.

Only the default **Light/Mint** base palette changes: deeper mint/ink, clearer surfaces, stronger separators and white content areas. Tokens live in `themes/light-mint.css`; Dark, Dracula and the other accent palettes retain their existing base values. Common button-state feedback uses each theme's own colors.

## Before → after

Same synthetic fixture, 390×844 Chromium mobile emulation. These are browser screenshots, not physical iPhone captures. The Peek pair demonstrates expanded controls before and collapsed controls after; Elements shows search, eye and pencil enabled together. With the same initial panel heights, the sample resource list grows from **184px to 376px** when the controls collapse (**192px recovered**).

| Area | Before: 2.6.1 | After: 2.6.2 |
| --- | --- | --- |
| Peek | ![Peek before](peek-polish/peek-before.png) | ![Peek collapsed after](peek-polish/peek-after.png) |
| Elements toolbar | ![Elements before](peek-polish/elements-before.png) | ![Elements after](peek-polish/elements-after.png) |
| Light/Mint | ![Light Mint before](peek-polish/palette-before.png) | ![Light Mint after](peek-polish/palette-after.png) |

Measured Light/Mint contrast: resource label **9.81 → 11.83:1**, URL **4.66 → 6.13:1**, section hint **2.80 → 4.67:1**. Source/header text measures **5.67:1** and section text **4.67:1** after refinement. These sample rendered CSS colors; they do not establish universal contrast compliance or physical high-brightness appearance.

## Verification

Runtime: `9866a254b3dbd52578c1d72ec3c17cd71b416b93`. [Results](peek-polish/TEST_RESULTS.json) · [Preservation checks](peek-polish/PRESERVATION.json) · [Checksums](peek-polish/CHECKSUMS.json).

| Check actually run | Result |
| --- | --- |
| New focused integration, source/bookmarklet/preview/Chromium/iOS runtime | 13 each; **65 passed** |
| Light/Dark/Dracula × four accent palettes | **12 passed**; 11 alternative base palettes unchanged |
| Both modes × three themes × 390×844 / 320×568 / 280×430 | **18 passed** |
| Existing relevant browser suites | **14 suites passed** |
| Existing Node/model/engine suites | **20 passed**, **5 historical skips** |
| iOS packaging fixtures | **8 passed**, also run by CI |
| Reproducible Chrome ZIP, CRC, hash, iOS runtime/project freshness | Passed |
| Real macOS-15 / Xcode 16.4 arm64 app + embedded extension archive | Passed; unsigned IPA uploaded |

The original missing search/pencil highlights were reproduced against PR #29 before changing the code. Focused tests check list identity and scroll restoration near its end, selecting more resources while collapsed, independent Peek scrolling/resizing, close/reopen behavior, independent active states, transient action feedback, Notes state, and Inspection Lock keyboard focus through hidden controls. The mobile matrix uses real emulated touchscreen taps, not only mouse clicks.

The 14 existing browser suites cover PR #29 frame gestures/Notes/Lock and safety, modes/lifecycle, Elements, Live Workspace, Dracula, Peek contrast, media, Sources/text preview, Content/captures/exports, personalization, Reveal and actual bookmarklet URL activation. They ran at checkpoint `950f4cd`; the final follow-up only changed secondary Mint text roles and the transient press outline. All five focused distribution runs and both theme/mobile matrices ran again after that adjustment. Historical skips need missing old source baselines and are not passes.

Direct comparisons confirm the scanner and 26 existing engine/UI/native modules are byte-identical to PR #29. Content's engine changes only its app version string. The notebook model, inspection shield core, launchers, permissions and persistent data schemas are unchanged. Collapse only changes existing child visibility and layout; it does not rebuild the list, scan the host, add observers or poll. Brief action feedback uses one delegated listener and at most one existing cleanup-managed timer.

Physical Safari/Orion validation remains necessary for native touch/keyboard/visual-viewport behavior, signing/installation/menu grants, and the appearance at high device brightness. Xcode compilation and Chromium emulation do not establish those results. Existing browser restrictions and data/storage boundaries remain in place.

## Packages and installation

| Distribution | Before: 2.6.1 | After: 2.6.2 | Change |
| --- | ---: | ---: | ---: |
| Readable source | 563,548 B | 570,936 B | +7,388 B |
| Bookmarklet | 545,717 B | 552,989 B | +7,272 B |
| HTML preview | 1,127,401 B | 1,142,179 B | +14,778 B |
| Identical Chromium/iOS runtime | 564,199 B | 571,587 B | +7,388 B |
| Chromium/Orion ZIP | 171,302 B | 172,837 B | +1,535 B (0.90%) |
| Unsigned iOS IPA | 254,701 B | 256,225 B | +1,524 B (0.60%) |

- **Bookmarklet:** replace the existing saved bookmark URL with the entire raw [Nous_Bookmarklet.txt](../../Nous_Bookmarklet.txt) line, including `javascript:`. Launch it from the saved bookmark on the webpage.
- **Chromium/Orion:** extract [Nous-Chrome.zip](../../chrome-extension/Nous-Chrome.zip) and reload the existing unpacked extension; retain the same installation/profile to preserve its settings. [Existing extension instructions](../../chrome-extension/README.md).
- **Native iOS Safari:** [download Nous-unsigned-iOS](https://github.com/JellyFangThunderBucket/Nous/actions/runs/49627554425/artifacts/16920869966), extract `Nous.ipa`, verify its checksum, then sign **both** the app and embedded Safari `.appex` using the existing compatible signing setup. Keep the same bundle identities when updating. Enable Nous in Safari Extensions. [Exact signing/setup instructions and limitations](../../ios-safari/README.md).

[Successful native build](https://github.com/JellyFangThunderBucket/Nous/actions/runs/49627554425) · [Build metadata](peek-polish/IOS_BUILD.json). The download requires repository access and expires after 30 days; the existing workflow can rebuild it. The artifact ZIP contains `Nous.ipa`, `Nous.ipa.sha256` and `Nous-build.json`. Both arm64 bundles are version 2.6.2/build 1, minimum iOS 15.4; identifiers remain `com.jellyfangthunderbucket.nous` and `.SafariExtension`, with only `activeTab`/`scripting`. The package is unsigned/unprovisioned; signing changes its checksum.

Chrome ZIP SHA-256: `d62fdd2b4ed8cd346350e839a8b0ce11f14afd6847ea4a6c9ad739ed171612e8`.

Unsigned IPA SHA-256: `d41ca005fe9652389d8f1cee1ae09f7d8c7e473763e0e5fdfca97129a49af7a3`.

Rebuild using the existing commands: `node build.cjs`, `python3 chrome-extension/package.py`; the existing iOS Actions workflow archives the native package. No dependency or build-system changes were introduced beyond including the scoped palette file.
