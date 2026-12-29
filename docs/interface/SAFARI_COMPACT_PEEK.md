# Safari — compact Peek

Peek's normal header is one URL/action strip. The eye button opens or closes the full source URL, resource label and attribution evidence. Copy, Open, Inspect this page and Close keep their existing handlers; Open and Inspect use icons with accessible labels. Each action retains a 44×44 CSS-pixel touch target. The resize handle is 6px high, and the non-button header remains a drag surface. No engine, permission, persistence or export behavior changes.

The detail section is collapsed on a new resource or when Peek closes. Escape closes details first, then follows the existing Peek-close behavior. Long URLs/evidence wrap and scroll within the optional detail section. Copy retains the entire original URL, including encoding, signed query parameters and fragments. Both Standard and Developer modes and Light, Dark and Dracula retain their existing palettes.

## Review

Same synthetic page, panel size and 390×844 touch viewport; these are Chromium screenshots, not physical Safari captures.

| Before | Compact |
| --- | --- |
| ![Previous Peek header](compact-peek/peek-before.png) | ![Compact Peek header](compact-peek/peek-after.png) |

At this size the header including its handle/border measures **135.19 → 51 CSS pixels**. Preview content grows **127.81 → 212 pixels** without increasing the panel height. The optional source/evidence section temporarily uses additional height only when requested.

## Validation and distribution scope

- **37 compact Peek checks passed** against the Safari extension bundle in Chromium touch emulation: 320×568, 390×844 and 844×390; both modes; all three themes. Verify fit, touch-target sizes, exact URL copying, expandable evidence, Escape, new-resource reset, Open, Inspect/back navigation, resizing, independent scrolling and close/relaunch. [Measurements/results](compact-peek/chromium-results.json).
- Eight existing browser suites passed: Peek collapse/state, narrow mobile layouts, text-preview contrast, Focus Editor, video Download, media resolution, Notes/lock/resize and interface safety. [Suite results](compact-peek/regression-results.json). Suites with distribution selection ran against the Safari bundle; the existing mobile/contrast suites use the identical generated source.
- Safari launcher/API checks, synthetic IPA packaging, release-workflow tests, source/entry-point checks and deterministic Xcode-project/resource checks passed locally. **Final CI passed**: all 37 compact Peek checks passed in both Chromium and WebKit. The existing 22 Focus Editor scenarios passed across generated entry points and in Firefox/WebKit; all 15 installed-extension acceptance checks passed. Native Xcode compilation/package verification and the preserved Android smoke-test job also succeeded. The existing workflow rebuilt other targets as regression checks; no platform release was published. An additional local pointer-drag check confirmed the compact URL strip still resizes Peek.

This iteration prioritizes Safari. The shared source and its generated JavaScript/CSS copies remain synchronized through the existing build; Chromium ZIP, Firefox XPI and Android release delivery are not part of this refinement. No new platform fork is introduced.

A physical iPhone Safari check remains necessary for visual scale, touch dragging, browser chrome and native keyboard behavior. Native compilation or desktop WebKit does not certify these. Update the signed Safari app using the same app/extension identifiers and signing identity to preserve extension-owned data. The unsigned IPA must retain and sign the embedded `.appex`; see [Safari installation/signing](../../ios-safari/README.md). No merge or release is performed automatically.

## Safari review build

[Download the unsigned iOS artifact](https://github.com/JellyFangThunderBucket/Nous/actions/runs/52415943675/artifacts/18101121702) from [run 52415943675](https://github.com/JellyFangThunderBucket/Nous/actions/runs/52415943675). Extract the actual `Nous.ipa` from the Actions ZIP, then sign/install it using the existing Safari installation procedure. The artifact also contains its checksum and native build report. GitHub access is required; retention is 30 days.

IPA: **376,852 bytes**, up 751 bytes from the preceding Focus Editor build. SHA-256: `119729ccfabfec712a180d8c41a5d29c504fa9563a1051eec073f123dcc72cd4`. Bundled engine SHA-256: `cc2f8affdf697e38bd51d25d73d8f1d9a5137a51a51a3394e28da93ea42cf724`. [Native metadata](compact-peek/native-build.json) is verified from CI packaging logs; the binary download redirect is unavailable in this execution environment.
