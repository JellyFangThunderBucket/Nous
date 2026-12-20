# Media resolution

**Video downloads:** tap **Download** beside Preview to request the selected video file using the browser’s native download handling. Remote videos are not buffered in Nous; the original URL, including signed parameters and fragments, stays intact. Browsers may open cross-origin media instead of saving it; use their native Save/Share controls in that case. A streaming manifest, segment, player address, protected source or MediaSource stream is not offered as a complete video download. Ordinary Blob URLs require identification through Inspect first; embedded video decoding retains the existing 2 MiB bound. No download occurs until you tap Download.

Open a page normally, launch Nous and choose **Video**. No media request is made
by discovery or by selecting a result. Existing row Copy keeps the complete
original resolved URL, including signed parameters and fragments.

Video also reads declared media in HTML code examples and deferred templates,
including highlighted source inside accessible open Shadow DOM. These rows say
**Code example declaration** or **Template declaration** and remain playback
unverified. Relative references use the declaring document's base URL, or an
explicit base inside that source snippet; source markup alone does not prove
which URL an inaccessible sandbox actually played. Entering Video refreshes the
current host-page scan locally; Rescan remains available for later changes.

Peek distinguishes direct candidates, HLS/DASH manifests, supporting segments,
player addresses and session-local resources. Its initial explanation and
discovery metadata describe available evidence, not a promise of playback.

- **Preview** explicitly creates a native player, with controls, inline video and
  metadata preload. It never autoplays. **Inspect** on a file loads native metadata;
  duration/dimensions and actual playing/error events update the explanation.
- **Inspect manifest** reads that selected manifest through normal fetch/CORS
  rules. It does not read child playlists, segments, encryption keys or licenses.
  Expand the declarations for quality variants, codecs, audio/subtitle groups,
  initialization and segment URLs. Copy URL/Open are explicit per-reference actions.
- **Sources** shows the selected readable manifest as inert text in the existing
  Sources panel. Its Copy is exact, like raw page HTML Copy. Reopening Sources
  normally returns to current-page HTML. Raw sources may contain signed URLs or
  sensitive page state; sanitized Copy details uses the existing export policy.
- **Inspect existing player** scans an already accessible iframe without loading
  it. Cross-origin or unavailable contents remain inaccessible. Preview player
  uses the existing explicit iframe Peek path; Open uses normal browser navigation.
- TS, M4S, CMFV and fragment-name MP4 candidates are supporting evidence. They
  cannot Preview as complete videos. A parsed manifest associates an existing
  segment row only when it declares the exact URL; no hostname/path guessing is used.

Native HLS is enabled when the browser advertises it, as Safari commonly does.
DASH is parsed and representations are exposed; manifest playback requires
advertised native DASH support. Clear single-file representations can be Peeked
as native file candidates. Nous does not bundle an MSE/adaptive DASH engine:
MediaSource support alone does not mean a browser can consume an MPD. Protected
declarations require the original player/key context; no DRM workaround is added.

Blob candidates are **Session only**. A bounded, explicit local read identifies a
readable ordinary Blob before a new preview attaches to its URL. Exposed
MediaSource objects stay with their original player. A failed read does not prove
MediaSource: revoked/unavailable/opaque URLs remain uncertain. Nous never revokes
page-owned URLs or duplicates a page player's source buffers.

Embedded video/manifest data URLs are decoded only on an explicit action, with a
2 MiB decoded-byte limit. Base64 and percent-encoded bytes are supported; fragments
remain available for preview/Copy. Large inline addresses are abbreviated in the
list and address bar; raw URL Copy remains complete. Data/blob URLs are redacted
from structured/shared exports, and inline bytes are excluded from capture
payloads. Only inspector-owned data-preview object URLs are revoked on replacement
or close. Relative references in opaque data/blob manifests have no hierarchical
base and are reported as unresolved; absolute references can be inspected.

## Bounds and security

Discovery reuses the resource scanner and its 2,500-row cap. Enhanced DOM media
attributes are bounded to 15,000 elements, 20 frames/two frame levels, 32 open
shadow roots, 1,000,000 characters per configuration and 2,000,000 configuration
characters per pass. HTML source parsing is additionally bounded to 32 samples,
128 KiB per sample, 512 KiB in aggregate and 128 media elements per sample.
Oversized/omitted declarations mark media discovery partial. Player objects are sampled through known own data properties;
getters/functions are not invoked. Embedded URL storage is limited to eight
entries and 2,800,000 encoded characters per pass. Limits are reported explicitly.

HTTP manifest inspection reads at most 512 KiB with cancellation and a 12-second
timeout. Parsers bound references to 256, HLS lines to 10,000, XML elements to
5,000 and DASH representations to 128. They yield during long loops and flag
partial samples. HLS encryption/track declarations and DASH BaseURL, template,
timeline, list and byte-range information are retained without fetching assets.
DTD/entity XML is rejected. Native XML parsing and individual decode operations
are synchronous within these input bounds; scheduling is not a hard latency bound.

Native metadata preload is a hint; the browser controls native buffering. The
JavaScript read/decode bounds are not guarantees about browser decoder memory or
network traffic after an explicit Preview/Play. Closed roots, private/session
regions, inaccessible frames and unloaded content are not bypassed. Existing
Content collections/import/export, Sources HTML, Peek inspection history, fonts,
Reveal, settings and local-first deployment remain available.

See the [executed checks, sizes, performance and device limitations](REPORT.md).
Install/update using the existing [bookmarklet and Chrome guide](../content/USAGE.md).
