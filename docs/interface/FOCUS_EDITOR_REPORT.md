# Nous 2.6.5 — Focus Editor verification

## Implementation

A shared in-place controller temporarily presents the original native input/textarea with its descriptive label, Cancel and Done. It does not move or clone the input, so its event path, native keyboard type, validation attributes and editing state remain intact. Delegated activation covers dynamically created controls without per-panel registration. The mobile default is on; desktop stays inline unless enabled in Settings. Existing per-site preferences store the override.

The inspector and extension-origin Extract frame use the same controller. Private-frame transport carries only editing state and viewport geometry. Rule values, labels, selections and key events remain private. Visual Viewport events drive animation-frame-coalesced geometry, safe-area padding and keyboard recovery; no assumed keyboard height is used. The original interface stays mounted and live rendering is deferred during editing. There are no new dependencies, permissions, storage schemas or network operations.

Done commits the field without clicking Run/Apply/Save. Cancel rolls back input and selection, including Notes' live model. Native blur or detected keyboard recovery retains the draft. Composing Enter/Escape cannot activate Nous shortcuts; detached composing controls close cleanly. Single-line Return completes; multiline Return remains a newline. Existing search, explicitly enabled live evaluation and auto-save handlers continue receiving normal input events.

## Executed verification

Application source SHA-256: `a7987c4dcd18502ee029869da690a6f6171b5c1e981c628d947672e3be373762`.

- Full local non-benchmark regression inventory: **70 passed, one skipped, zero failed** across 71 scripts. The local Chromium administrator policy blocks unpacked extensions, so that check is run independently in CI. [Per-script inventory](focus-editor/local-tests.json).
- **22 Focus Editor scenarios** passed against source, decoded Safari bookmarklet, HTML preview, Chromium bundle and Safari bundle entry points in Chromium. The suite exercises text entry across resource search, Extract rule fields/source/results, dynamic pipeline stages, Notes/volume names, Elements selector/live drafts and Content numeric controls. It also tests future input types, native validation/undo/maxlength, exact regex/multiline text, original-node identity, Cancel/Done/blur, IME isolation, scale/orientation recovery, concurrent page styles, tab/Peek/scroll/drawer restoration, themes, cleanup and desktop/API fallbacks.
- Protected Extract document tests passed with the mobile Focus Editor default enabled. No rule field content is sent to the inspected page. Actual installed-extension/private-storage acceptance runs separately in CI.
- **Final CI passed**: the same 22 scenarios passed in Firefox and WebKit, and all five Chromium distribution entry points passed. The installed Chromium extension passed all **15** real acceptance scenarios, including cross-domain/window/restart rule persistence and protected Focus Editor open/Cancel/repeated reopen. Generic distribution browser checks passed 12 scenarios in each of Chromium, Firefox and WebKit. Browser automation uses synthetic viewport/composition/orientation signals; it does not open a physical iOS keyboard.
- Existing extraction, worker isolation, collection persistence, media/downloads, Reveal, Elements editing, inspection lock, Notes, exports, storage migration, themes and packaging regressions were included in the local inventory. Legacy flow tests deliberately choose inline editing; dedicated tests cover default-on mobile editing.
- Package checks verified committed Chromium ZIP and Firefox XPI payloads/checksums, generated Safari resources and Android resources. Native iOS CI verified archive structure, matching app/extension identifiers and versions, arm64 device binaries, executable modes, CRCs and bundled source hash. Android CI built both APK types and passed the real emulator WebView smoke test.

Two real regressions found during implementation were fixed and covered: idle page scrolling could schedule a Focus Editor frame during Reveal, and composing Escape could close the underlying inspector. WebKit cursor restoration after focus/blur was also corrected. A zoom/keyboard fixture now waits for the resized viewport to paint before simulating its recovery, avoiding a wall-clock race in slow browser engines.

## Performance and sizes

Baseline: pre-feature commit `75018b1` (2.6.4). Final source and benchmark hashes are retained in the linked JSON. Launch measurements alternate baseline/current in the same warmed Chromium 156.0.8078.79 process, mobile/touch viewport 390×844 with 4× CPU throttle, 1,000 links, three warmups and seven samples per build. Median launch was **304.7 ms → 302.0 ms**. This small difference is measurement noise, not a speedup claim. There is no observed launch regression in that run and no iPhone, cold-launch, heap or frame-rate certification.

The unchanged extraction benchmark measured 57.2 ms median total for 100 paragraphs and 1,332.7 ms for 1,200 paragraphs. The larger input correctly reported its existing result-character budget and partial extraction. Its observed median maximum timer gap was 154.1 ms; the report does not claim uniformly frame-smooth extraction. Focus Editor itself only schedules geometry while active or viewport dimensions change; it has no idle polling and its child observer is connected only during editing. [Raw measurements](focus-editor/performance.json).

| Distribution | Before bytes | After bytes | Change |
| --- | ---: | ---: | ---: |
| Shared source | 614,266 | 635,414 | +3.44% |
| Safari bookmarklet | 595,669 | 616,431 | +3.49% |
| Universal bookmarklet | 844,508 | 872,800 | +3.35% |
| HTML preview | 2,073,446 | 2,143,848 | +3.40% |
| Chromium ZIP | 281,604 | 292,045 | +3.71% |
| Firefox unsigned XPI | 282,049 | 292,495 | +3.70% |

[All local SHA-256 checksums](focus-editor/packages.json). Native builds can differ in size/checksum despite identical JavaScript because Xcode/Gradle packaging is separate; their own build reports identify the bundled source.

## Native builds and installation

Final successful [Actions run 52402086957](https://github.com/JellyFangThunderBucket/Nous/actions/runs/52402086957) tested commit `97399d8fb910c74e3137d35106c0379e24450bf6`. Subsequent commits contain documentation/evidence only; their application source hash is unchanged. All three build/test jobs passed. Release publication was correctly skipped for this feature branch.

- [Unsigned iOS artifact](https://github.com/JellyFangThunderBucket/Nous/actions/runs/52402086957/artifacts/18095530879): contains `Nous.ipa`, its checksum and `Nous-build.json`. The IPA is **376,101 bytes**, SHA-256 `be3079bb6f87222fb04868d4cc05f1d2579bde6e7a306b79de0fd973b6fdc877`.
- [Browser distributions](https://github.com/JellyFangThunderBucket/Nous/actions/runs/52402086957/artifacts/18095197082): rebuilt bookmarklets, Chromium ZIP, unsigned Firefox XPI and checksum manifest.
- [Android packages and smoke-test evidence](https://github.com/JellyFangThunderBucket/Nous/actions/runs/52402086957/artifacts/18093348551): unsigned release APK **218,771 bytes**, debug APK **266,292 bytes**, checksums and emulator validation. WebView 124.0.6367.219 passed native toolbar launch, injection, Developer mode, worker extraction, capture persistence and close/relaunch. The emulator does not certify a physical Android keyboard.

Actions downloads require GitHub access and expire after the configured 30-day retention. They are enclosing artifact ZIPs; extract the actual `.ipa`/`.apk` inside. CI verified matching engine hashes and package integrity. Native artifacts were not downloaded locally because their redirect is blocked by the execution environment's network allowlist. [Native artifact metadata](focus-editor/native-builds.json).

1. **Bookmarklet:** replace the existing saved bookmark's URL with the complete contents of [Nous_Bookmarklet.txt](../../Nous_Bookmarklet.txt), retaining the `javascript:` prefix. Launch the saved bookmark on an ordinary webpage. Do not uninstall Nous or clear website storage. Use [Nous_Universal_Bookmarklet.txt](../../Nous_Universal_Bookmarklet.txt) for the existing universal transport path.
2. **Chromium/Orion:** extract [Nous-Chrome.zip](../../chrome-extension/Nous-Chrome.zip) and update/reload the existing unpacked extension from the same installation path/identity. Do not remove the installed extension to update it, because removal may delete extension-owned rules.
3. **iPhone Safari:** download/extract the Actions artifact, sign the actual `Nous.ipa` including its nested `.appex` with the existing compatible signing method, and update the app using the same identifiers. Enable Nous in Safari's extension settings and allow the current webpage. An unsigned IPA cannot install directly; a signer that strips extensions will prevent Safari-menu registration. [Full signing/install requirements](../../ios-safari/README.md).
4. **Firefox/Android:** use the generated XPI/APK through the existing installation flow. Regular Firefox requires Mozilla signing; the committed XPI is an unsigned development package. Android debug APKs have a development key; an unsigned release APK needs signing. Updating requires the same package identity/signing key. [Platform installation](../../platforms/README.md).
5. Open Settings and confirm **Focus Editor** is enabled on the phone. Tap a text field; Done keeps its value, Cancel restores it. Turning the preference off restores inline editing without deleting data.

No release, tag publication or merge was performed for this feature.

## Device limitations and review images

Physical iPhone Safari validation has been requested and remains pending. Xcode compilation and desktop WebKit are not physical iOS validation for keyboard presentation, dictation, native undo/selection handles, accessory-bar navigation, automatic zoom, safe areas or animated rotation/dismissal. The [device checklist](FOCUS_EDITOR.md) specifies those checks. Floating/split keyboards and browsers that expose neither blur nor useful viewport recovery may require Done. Browser/native-container address bars are outside the Nous inspector. Rich-text markup transactions are outside the plain-text field contract.

Review images show touch viewport emulation with no native keyboard drawn: [Light](focus-editor/focus-light.png), [Dark](focus-editor/focus-dark.png), [Dracula](focus-editor/focus-dracula.png), [multiline in a simulated 360px available viewport](focus-editor/focus-multiline.png). They verify presentation only.
