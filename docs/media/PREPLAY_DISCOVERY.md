# Video discovery before playback

The user's physical Safari report: MDN's flower video appeared in Video only after playing for a few seconds. The current scanner already reads ordinary `video`/`source` attributes without requiring playback. This fix addresses exposed source declarations and readiness gaps in interactive documentation; it does not assert that every inaccessible player can be inspected.

## Reproduction and cause

MDN's public [video reference](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/video) declares two flower sources. Its frontend [code-example component](https://github.com/mdn/fred/blob/main/components/code-example/element.js) replaces examples with custom elements that render syntax-highlighted source in open Shadow DOM, including hidden examples. The [interactive example](https://github.com/mdn/fred/blob/main/components/interactive-example/with-tabs.js) uses a [sandbox runner](https://github.com/mdn/fred/blob/main/components/play-runner/element.js) with a separate origin. These implementation sources were read through GitHub during investigation.

The existing scanner ignores markup rendered as text in `pre`/`code`. Decorative components can also consume the existing 32-root budget before source examples are reached. Finally, opening a resource tab previously reused the original snapshot; it did not pick up declarations rendered after launch.

The local, mobile Chromium fixture reproduces that component/source/sandbox arrangement without loading or playing media. Pre-fix: **0 flower URLs** without timing evidence; **1** after supplying a synthetic recorded-media timing entry. Ordinary unplayed native sources already returned **2**. Fixed: **both flower URLs** are found before playback, with no timing entries. [Raw baseline reproduction](preplay/REPRODUCTION.json) and [source-build checks](preplay/SOURCE_CHECKS.json).

Direct navigation to developer.mozilla.org was denied by the cloud network policy; a request for access was outside the published configuration. The live DOM on the user's device was not inspected. This is a confirmed scanner gap and a local reproduction of the reported pattern, not a successful live/physical Safari reproduction.

## Implementation and behavior

Read bounded source snippets in detached template contents, using the browser's inert HTML parser. Parse only exposed `video`/`source` declarations; no scripts, custom-element constructors, media playback, preload or asset fetch is initiated. Native media, hidden/deferred declarations, JSON/player configurations, timing observations, manifests, segments and fonts continue through the existing scanner/classifier/deduplication.

Rows identify **Code example declaration** or **Template declaration** and retain **Playback unverified**. Peek explains that a declaration is candidate evidence. Exact URL Copy retains query order, escapes and fragments. HTML entities are interpreted as markup; relative URLs use an explicit base inside the snippet or the declaring document's base. A snippet's relative URL is not proof of an inaccessible player's effective URL. Ordinary candidates remain explicitly previewed through the existing controls.

Within the existing 32-root cap, open roots containing media/source markup take priority over decorative roots. Closed roots and cross-origin documents remain inaccessible. Private/editable sources, private-page source declarations, and unverified blob strings inside examples are excluded. Entering **Video** refreshes the current host-page snapshot; it does not fetch inspected pages, execute examples or trigger lazy loading. Use **Rescan** if the page changes afterward.

Source parsing limits: 32 samples, 128 KiB per sample, 512 KiB total, and 128 media elements per sample. Existing 2,500-row, DOM-node, frame, root and configuration limits remain in force; omitted/oversized source samples mark discovery partial.

## Installation and device recheck

Install the bookmarklet from this change's branch: open `Nous_Bookmarklet.txt`, choose Raw, copy the complete line beginning `javascript:` into the saved bookmark URL. Reload the MDN reference, leave the flower paused, launch Nous and tap **Video**. Search `flower`, then Copy each candidate. Test native Preview only as a separate explicit action. The repository is private, so sign in to GitHub for file access.

The Chrome ZIP is regenerated from the same source; extract it and Load unpacked at `chrome://extensions` with Developer mode enabled. Existing installations can reload their unpacked directory after replacing the files.

Physical iPhone Safari and Orion still need this specific pre-playback check. Earlier successful device results for build 72e9000 do not validate this new build. Cross-origin-only media with no exposed declaration remains inaccessible until the page itself makes a URL available; the fix never bypasses that boundary.

## Automated evidence

Validation and package/performance measurements are recorded alongside this report as they finish. The focused suite covers unplayed/native/hidden videos, highlighted examples, shadow-root priority, templates, relative/extensionless/signed URLs, HTML entities, manifests/segments, duplicates, exact Copy, inert malicious markup, malformed input, privacy, caps, inaccessible frames and late-rendered content on entering Video. Full script logs and distribution checks will be retained in `preplay/`.
