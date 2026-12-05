# Desktop package notes — Nous 2.3

`Nous-Chrome.zip` is a self-contained Manifest V3 extension using the complete
Nous 2.3 source, including Extract, Content, provenance, collections, media resolution and
the existing resource/font/Peek/Sources/Reveal features. It downloads no runtime code.
The source, bookmarklet, preview and Chrome engine are generated together.

## Build and contents

```sh
node build.cjs
python3 chrome-extension/package.py
python3 chrome-extension/package.py --check
node tests/chrome-extension.cjs
node tests/chrome-extension-browser.cjs
node tests/chrome-extension-install.cjs
NOUS_ENTRY=chrome node tests/content-ui-browser.cjs
NOUS_ENTRY=chrome node tests/media-resolution-browser.cjs
NOUS_ENTRY=chrome node tests/capture-diagnostics-browser.cjs
NOUS_ENTRY=chrome node tests/workbench-browser.cjs
node tests/workbench-safety-browser.cjs
```

`build.cjs` synchronizes the readable content, media and workbench modules before regenerating all
entry points. `package.py` packages a fixed allowlist with sorted paths, fixed
timestamps and permissions. `manifest.json` is at the ZIP root, ready to extract
for Load unpacked. The package check verifies ZIP integrity, checksum and source
provenance. Exact sizes and repeated-build evidence are in the
[current package report](../docs/workbench/REPORT.md).

`nous.js` wraps the complete `Nous_Source.js` in a small launcher boundary,
returning success or a concrete initialization error to the popup. `source.json`
records the source SHA-256. Complete embedded-source equality and its hash are
checked, including when validating an existing ZIP.

## Permissions and behavior

Only `activeTab` and `scripting` are requested. Nothing is injected at install,
startup or navigation; no background service worker, host permissions, automatic content scripts or
remote code are added. Extract uses terminable local Blob Workers on demand and
ships pinned MIT JSONPath-Plus path selection with expression evaluation removed.
Its license notice is included in the ZIP; restrictive page CSP may block workers,
with a documented safe fallback. Clicking the extension grants
access to that tab. The launcher injects the local bundle in the main frame's
MAIN world, retaining the bookmarklet's page context and accessible frames, then
closes after acknowledgement. Clicking again toggles the same instance; the
bookmarklet and extension recognize each other's inspector.

Content starts extraction/observation only when its tab is opened. Collections
use the page origin's storage, not privileged global extension storage, so the
website's scripts can read saved captures. Transfer collections across origins
with explicit files; see [usage](../docs/content/USAGE.md). No other tabs are read.

Chrome internal pages, the Web Store, file URLs and some built-in viewers are
unavailable. Unsupported URLs and injection failures remain visible in the
launcher with Retry and plain-text error details. No policy or response header
is modified.

## Verification

The current report records executed manifest/permission/asset checks, exact
embedded source/hash/syntax checks, mocked launcher/API contract checks, desktop
engine interactions, Content's four-entry-point fixtures, original scanner and
UI regression results, ZIP integrity and deterministic builds. Controlled engine
fixtures exercise exact signed video/font URL Copy, manifests, Reveal, raw
Sources Copy, Peek/live inspection/Back, sanitized export, preferences,
open/close and bookmarklet interoperability, initialization failure, zero
automatic discovery requests and an untouched second tab.

Launcher fixtures use mocked Chrome APIs; engine fixtures inject the exact
packaged engine into ordinary Chromium pages. These do not establish the real
activeTab grant, toolbar/popup lifecycle or keyboard shortcut behavior.

## Installation check still required

The actual ZIP is extracted for `tests/chrome-extension-install.cjs`. The managed
Chromium browser refuses the real unpacked load with:

> Loading of unpacked extensions is disabled by the administrator.

The check reports **SKIP**, not a pass, and does not override policy. On a desktop
Chrome profile that permits unpacked extensions, load the extracted directory,
pin Nous and verify toolbar toggle/shortcut, Content capture/download/import,
Video/Styles exact Copy, Reveal and the activeTab grant. Windows/macOS and physical
iPhone Safari behavior still require their respective devices.

Media fixtures exercise real local MP4/WebM/MOV playback, explicit native HLS
capability handling, bounded manifest/Blob/data reads, access failures and cleanup.
See the [media guide](../docs/media/USAGE.md) for native DASH/MSE limitations and
the distinction between exact raw Sources/URL Copy and sanitized Copy details.

Extract fixture checks cover every entry point, real Worker timeouts/cancellation, CSP fallback, inert imported HTML, shared redaction in all six formats, source attribution and native collection persistence. Physical Orion/iOS extension hosting is unverified; no additional APIs or permissions are assumed. See [workbench compatibility and limits](../docs/workbench/USAGE.md#bounds-and-compatibility).

The separate [physical Safari bookmarklet report](../docs/safari/PHYSICAL_VALIDATION.md) records user passes on build 72e9000, iPhone 17 Pro Max / iOS 27.0. It is not an extension-installation pass; CSV/TSV/Markdown/HTML exports and subsequent status styling were outside that physical session.
