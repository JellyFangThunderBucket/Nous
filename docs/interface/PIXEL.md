# Pixel theme and quick actions

**Current refinement:** [2.6.6 palette, protected Extract fix and review build](PIXEL_REFINEMENT.md). [Reusable theme specification](PIXEL_THEME_SPEC.md). The measurements and screenshots below preserve the original 2.6.5 implementation.

Choose **Settings → Theme → Pixel**. It uses Thalamark's cream/purple palette, Pixelify Sans for interface labels, the same small dusk artwork, square/stepped frames, raised input edges and native selects. Source text, extracted values and technical editors keep their existing readable typefaces. The default theme and existing Light, Dark, Dracula and Device choices remain available. The existing per-website preference stores the theme; no storage schema changes.

**Settings → Quick actions → Open** opens a grouped, searchable action palette. While the main Nous interface has focus, **⌘K / Ctrl+K** opens or closes it. Arrow keys move, Enter selects and Escape closes. The palette calls existing resource tabs, Content, Extract, Elements, Sources, Notes, rescan, copy/export and theme handlers. It respects Developer mode and hidden-control preferences, and rechecks availability before execution. It cannot run imported scripts or user-defined commands. Website input shortcuts are not intercepted.

On mobile, opening quick actions shows its buttons without automatically raising the keyboard. Tapping its search uses the universal Focus Editor: type, then Done to return to the filtered actions. Cancel restores the opening query. Done keeps the query without executing an action. Native keyboard dismissal follows the existing Focus Editor behavior. Closing the palette preserves the underlying draft, selection and interface state.

Pixel loaders appear only during real capture, source inspection or extraction work. They stop after completion, errors or cancellation, honor reduced motion and pause in hidden documents. Other disabled controls do not pretend to be loading.

## Preview

Chromium viewport/touch emulation; no native iPhone keyboard is drawn.

| Settings | Quick actions | Compact Peek |
| --- | --- | --- |
| ![Pixel settings](pixel/pixel-settings.png) | ![Pixel quick actions](pixel/pixel-commands.png) | ![Pixel Peek](pixel/pixel-peek.png) |

## Implementation and preservation

- `themes/pixel.css` owns the scoped palette and control treatments; existing themes keep their rules. All selectors target Nous, not the inspected page.
- `interface/pixel.js` lazily registers the local font while Pixel is active, unregisters it on theme change/close and prevents late registration after destruction. The font source accepts only bounded local WOFF2 data, so changing a CSS variable cannot introduce a font network request.
- `interface/commands.js` / `commands.css` provide a bounded local action palette: 128-character search, at most 40 fixed actions, native text input, focus containment and cleanup. They use existing handlers rather than duplicating extraction/navigation engines. Text is inserted as text, never HTML. No capture/rule values cross the private Extract boundary.
- The same Pixel styling/font controller runs in the protected extension-origin Extract document. Its keyboard events stay private. The command shortcut operates in the main inspector; from protected Extract use the existing Settings tab to reach Quick actions.
- The existing build embeds the 8,216-byte font and 1,249-byte scene locally. No React, shadcn runtime, remote font, tracking, service, permission or new build dependency is introduced. Font licensing accompanies all distributions. [Asset provenance/checksums](pixel/assets.json); [SIL OFL](../../themes/pixel/OFL.txt).
- Extract engines, rules, collections, captures, exports, media, Peek, Sources, Reveal, Notes, lock and live DOM editing are preserved. Shared generated resources/packages remain synchronized; Safari is the review delivery target. No release or merge is performed automatically.

WebKit testing exposed an existing touch-completion issue in Focus Editor: relying on a compatibility click could leave Cancel unapplied. Completion now handles the owned pointer release, retains keyboard/native click fallback, rejects a release outside the control and consumes delayed clicks to prevent tap-through. Enter on Cancel keeps native button semantics instead of committing a single-line field. The regression fails before the fix and passes afterward; this is shared controller behavior, not a Pixel-only keyboard workaround.

## Executed checks

[Successful CI run 52469892657](https://github.com/JellyFangThunderBucket/Nous/actions/runs/52469892657), application commit `a64f19afa0fc88be2add3ebb270682899dbc0f36`, source SHA-256 `63f007e3cecc09d02f72d4366727cc3e7447dea4dce8c563dfad435c1980eeff`:

- **17 Pixel scenarios passed in each of Chromium, Firefox and WebKit**: real local font loading, preference persistence, theme isolation, input/dropdown styling, exact draft text, semantic contrast, command grouping/search, literal malicious queries, keyboard/focus/cursor restoration, current mode restrictions, actual busy lifecycle, reduced motion/hidden tabs, mobile Focus Editor at 320/430px in both modes, compact Peek, missing/blocked font APIs, bounded local font validation and close-during-load cleanup. [Local scenario inventory](pixel/chromium-checks.json).
- **23 Focus Editor scenarios passed** in Chromium against source/bookmarklet/HTML preview/Chromium/Safari entry points and against source in Firefox/WebKit. New checks include pointer-release completion without a compatibility click, tap-through suppression, cancelled gestures and keyboard Cancel.
- Protected-document tests passed with Pixel and mobile Focus Editor enabled: bundled font, light color scheme, static worker, private global rule save, host source capture without rule text in source RPC, Content save and JSON export. Stubbed APIs test functionality; the separate **15 real installed Chromium extension acceptance scenarios** passed as well.
- All **37 compact Peek checks** passed in Chromium/WebKit. Existing distribution, worker safety, download, source and packaging checks passed in CI. Native Xcode app/embedded-extension compilation and IPA integrity checks passed. The preserved Android build/emulator workflow also passed; no physical Android claim.
- An additional Chromium CDP touch-swipe check scrolled the command list from 0 to 297px while page scroll remained 0. It is simulated touch, not device certification.

The final post-touch-fix local sweep completed with **72 passing scripts, one managed-browser policy skip and zero failures** across 73 scripts. [Per-script results](pixel/local-tests.json). The administrator blocks unpacked local Chromium extension installation; the actual installed-extension acceptance runs in CI without changing that policy.

## Package impact

Baseline is a clean rebuild of main commit `698297c`, including compact Peek, through the existing scripts; no stale ZIP is used for the comparison. [Exact sizes and SHA-256 checksums](pixel/packages.json).

| Build | Before bytes | After bytes |
| --- | ---: | ---: |
| Shared source | 637,679 | 677,290 |
| Safari bookmarklet | 618,690 | 657,947 |
| Universal bookmarklet | 875,821 | 925,880 |
| HTML preview | 2,151,477 | 2,280,739 |
| Chromium ZIP | 292,780 | 328,923 |
| Firefox XPI | 293,230 | 329,373 |
| Unsigned Safari IPA | 376,852 | 413,045 |

The IPA grows 36,193 bytes (9.60%). This includes locally embedded typography/art, licensing, the palette and the Safari touch correction. The feature introduces no idle polling or JavaScript animation loop; loaders are CSS animations active only for real busy states. Package size is measured; physical-device frame rate, memory and cold-launch behavior are not certified here.

A separate warmed launch benchmark used Chromium 156.0.8078.79, a 390×844 touch viewport, 4× CPU throttle, 1,000 links, three warmups and seven alternating samples per build. Median default-Light launch was **579.7 → 600.0 ms** (+20.3 ms, +3.50%) in this run. It includes synchronous layout; it is not a cold-launch, Pixel font-load, physical iPhone or frame-rate measurement. The raw report also retains the existing bounded extraction benchmark and partial-result warnings. [Measurements/method/source hashes](pixel/performance.json).

## Safari review build

[Download the unsigned iOS artifact](https://github.com/JellyFangThunderBucket/Nous/actions/runs/52469892657/artifacts/18122054757). Extract `Nous.ipa` from the Actions download, then sign the app **and its embedded Safari extension** using your existing compatible signing method. Update with the same identifiers/signing identity to preserve extension data. Enable Nous in Safari's extension settings and launch it on a webpage. Choose **Settings → Theme → Pixel**, then try Quick actions.

IPA SHA-256: `81d2c86c1508ad3f5dff313f09f7116868bcd5c56268cc0409ebef718361bc22`. [Native build metadata](pixel/ci-build.json). CI verified archive integrity, identifiers, versions, device binaries and the bundled engine hash. The native binary redirect is unavailable in this execution environment, so it was not downloaded locally. GitHub artifact access is required; retention is 30 days. [Existing installation/signing requirements](../../ios-safari/README.md) apply. No release asset was published.

## Limits and device check

Physical iPhone Safari and Orion checks remain pending. Desktop WebKit, touch emulation and Xcode compilation do not certify native keyboard animations, dictation, selection handles, OS dropdown sheets, browser chrome, zoom or signing behavior. Native dropdown menus retain the platform's UI; their Nous controls receive the Pixel treatment. Sites can block data fonts/images through CSP; the interface retains readable local fallback fonts/surfaces and does not fetch a substitute or bypass the policy. The dusk header is static, not the animated Alpine Hero component or a scene browser.

On iPhone, verify Pixel persistence, palette filtering with Done/Cancel/native dismissal, list swiping, keyboard/cursor behavior, orientation, 44px actions in Peek, rule/collection persistence and reverting to another theme. Confirm that the original website's text fields still behave normally. Browser-reserved shortcuts and the protected Extract frame can limit ⌘K/Ctrl+K; the Settings button remains available.

Design references: the supplied [MZML loaders](https://ui.mzml.dev/docs/pixel-loaders), [command](https://ui.mzml.dev/docs/pixel-ui/command), [input](https://ui.mzml.dev/docs/pixel-ui/input) examples and attached TSX snippets. Typography and dusk art are reused from [Thalamark](https://github.com/JellyFangThunderBucket/Thalamark/tree/main/ThalamarkExtension/Resources/pixel) at the owner's request. The implementation adapts their presentation/interaction ideas to Nous's existing architecture rather than importing a separate component framework.
