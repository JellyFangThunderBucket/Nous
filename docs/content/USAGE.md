# Nous 2.6 usage

Nous starts in **Standard**: discovery, search, Content capture, presets, copying and export. The upper-right **Developer mode** switch reveals Elements, Sources, custom extraction methods, pipelines and diagnostics; it preserves existing data/settings and saves for this website. [Mode details](../interface/MODES.md).

## Install or update

**iPhone Safari bookmarklet**

1. Open [Nous_Bookmarklet.txt](../../Nous_Bookmarklet.txt) in its **Raw** view on GitHub and copy the complete single line, starting with `javascript:`. The bundled [preview](../../Nous_Preview.html) also has a Copy bookmarklet control when opened locally.
2. Bookmark any page in Safari, edit that bookmark, name it **Nous**, and replace its URL with the copied line. To update, replace the existing Nous bookmark's URL with this version.
3. Visit a page normally, let its public content render, then open the Nous bookmark. Run the bookmark again to close it, or use Close.

The bookmarklet URL contains intentional %25/%23 escapes; keep them intact when copying into Safari. The [URL transport fix and launch checks](../bookmarklet/URL_ENCODING.md) explain the correction.

The user [physically validated build 72e9000](../safari/PHYSICAL_VALIDATION.md) on iPhone 17 Pro Max / iOS 27.0 / native Safari, including installation, extraction, copying, JSON/text export, persistence and video/font workflows. That report covers those completed checks; later styling builds and other browser/page conditions need their own checks. Sites and Safari can restrict bookmarklets, frames, clipboard access or downloads.

**Desktop Chrome extension**

1. Download [Nous-Chrome.zip](../../chrome-extension/Nous-Chrome.zip) and extract it.
2. Open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select the extracted directory containing `manifest.json`.
3. Pin Nous, visit an HTTP(S) webpage, and click its toolbar icon. Click again to close. The shortcut is `Alt+Shift+N` (`Ctrl+Shift+N` on macOS); Chrome can reassign it at `chrome://extensions/shortcuts`.

To update an unpacked installation, replace the extracted files with the new ZIP's files and press **Reload** on its extension card. Nous requests only `activeTab` and `scripting`. It has no background crawler or remote runtime. Protected Chrome pages, the Web Store, file URLs, built-in viewers and administrator policy can prevent injection. Actual unpacked installation was blocked by policy in the test environment; the bundled engine and launcher were tested separately.

## Resolve media

Choose **Video**, then a result to open Peek. **Preview** explicitly creates a native player; **Inspect manifest** reads only that selected HLS/DASH declaration, exposing qualities, tracks and supporting segments. **Sources** shows a readable manifest; URL Copy stays exact, while **Copy details** uses sanitized exports. Discovery and selection make no media requests. See [media usage, bounds and browser limitations](../media/USAGE.md).

## Inspect content

Open a page, launch Nous, and tap **Content**, beside All. The familiar search field now searches content, identifiers, selectors, metadata and attribution. Choose a category to narrow it further. The record count, duplicate count, live state and limit warnings describe the current extraction.

Expand a record for its full text or structured JSON, source page, document, canonical URL, permalink, capture time, selector, parent ID and attribution explanation. **Copy record** copies a sanitized JSON envelope containing that record and its provenance. **Open source** opens an available HTTP(S) source explicitly; it does not load anything during extraction.

Extraction progresses in finite batches. The status line distinguishes active work, accessible-scope completion and partial coverage; exports made before completion are marked accordingly. Capture page waits for the requested pass.

The record hierarchy keeps articles, posts, comments, replies, figures, navigation and their fields related through `id` and `parentId`. A comment body is a child of its comment; a nested comment is a child of its parent comment. Authors and communities are observations in that document, not identities correlated elsewhere. Metadata is labeled **declared** rather than presented as rendered or independently verified.

**Live** observes rendered changes while Content is open, using debounced incremental updates rather than polling. It also recognizes ordinary History API SPA navigation, same-origin frame loads and media load/error events. Turn Live off to pause. **Rescan** reads the current accessible DOM and refreshes the existing resource snapshot without fetching a page. Use it when a site changes in a way the observer cannot see. Leaving Content or hiding the document suspends its observation; closing Nous releases its observers and timers.

Hidden post/comment placeholders, blocked frames, unloaded or failed media and excluded private/session regions have explicit availability records when detectable. Their hidden/private text is not read. Content requires an accessible live document: an inert HTML fallback from an existing Peek cannot establish rendered content. Open that page and run Nous there instead. A same-origin live page already being inspected in Peek can be used while its frame is visibly displayed.

The generic extractor runs everywhere. Reddit adds recognition of public rendered posts, comments, nesting, authors, communities, scores, timestamps, permalinks and displayed profile descriptions. It does not expand collapsed threads, retrieve profiles, scroll to load more, or call Reddit APIs.

## Programmable extraction

Tap **Extract** to run Regex, CSS, JSONPath or XPath against a selected snapshot, inspect real results, apply pipelines and save into native Content captures. Rules/pipelines save per origin and transfer as validated configuration files; [workbench usage, sources, examples and safety limits](../workbench/USAGE.md) explain the controls. No API response body is inferred from a timing URL, and no rule executes arbitrary code.

## Copy and export

If Content shows only the page title, expand **Extraction diagnostics**. Title provenance proves a declared title was read; it does not establish that the body rendered or was saved. Diagnostics show readiness, evaluated/rejected elements and reasons, retained rendered characters, extraction method, access limits and capture failures. Uncovered accessible text in custom elements, table cells or bare body text uses a labeled rendered-text fallback with source selectors; it does not read hidden/private text or pixels.

**Capture page** saves the current observation; **Save collection** exports saved captures. A live record has no saved capture links until it is saved, and `captures: []` can mean that no pages have been saved for this origin. Collection exports now explain an empty array. Loading, inaccessible/protected documents, failed persistence and retention failures have separate diagnostics. If storage fails, export the in-memory collection before leaving. See [pipeline findings, reproduction and checks](../capture-diagnostics/REPORT.md).

- **Copy results** copies the currently searched/filtered content as plain text with provenance. Selecting a category changes it to **Copy category**; the search still applies.
- **Export…** offers plain text, Markdown, JSON, CSV and TSV, with explicit category selection and an **Include technical resources** switch. Export uses the selected current page, saved capture or combined captures and the dialog's categories, independent of the search text. Technical resources are off by default.
- **Captures and options → Include technical resources** adds the original scanner's resource observations to the Content view, with classification and uncertainty explanations. Selecting a technical category enables this switch.
- The original resource tabs, search, Peek, Reveal, Back and inspection history remain available. **Video → Copy** copies the complete discovered video URL; **Styles → search `font` → Copy** does the same for font files.

Structured exports include each record's source page URL, declared canonical URL when present, capture timestamp, category, value, source selector, permalink, attribution and confidence. JSON retains the graph and extra fields, using compact whitespace and deriving a singleton observation from the primary source fields when omitted. Plain text/Markdown share numbered source contexts; CSV/TSV flatten the graph and serialize structured values in quoted cells. Spreadsheet formula prefixes are escaped. Category selection or truncation can leave a `parentId` whose parent was excluded.

Content exports, copied Content records/categories, saved collections, the original resource **Copy list**, and resource JSON export apply authentication/session redaction. They remove recognized token/session keys, signed authentication parameters, private chat/sync identifiers, URL credentials, Bearer values and JWT-shaped values; ordinary public URL encoding, query parameters and fragments are preserved. A redacted signed URL may no longer work. Redaction is heuristic: an opaque secret with no recognizable context cannot reliably be identified.

**The original individual resource Copy and raw Sources HTML Copy remain exact inspection controls. They are not sanitized exports and can contain sensitive URLs or page state.** This preserves the requested copy-ready video/font URLs and existing source inspection behavior. Review those copies before sharing.

## Accumulate manually visited pages

1. Tap **Capture page** on each page you choose to inspect. Capture collections require an HTTP(S) source page. A capture saves a sanitized snapshot of extracted content and the current resource observations with their source URL and timestamp. It never visits links.
2. Choose a capture in the selector to inspect it individually, or **Combined saved captures** for a deduplicated view and combined export. Duplicate observations retain their contributing source URLs/timestamps. The graph is remapped to retained parent IDs.
3. Expand **Captures and options** to **Save collection**, **Import collection**, adjust limits or **Clear captures**. Import accepts Nous collection JSON, not an ordinary single export; importing the same capture ID twice is idempotent.

Bookmarklets have no shared cross-site storage. Captures persist in the current origin's local storage, which **that website's scripts can read**. On another origin, save a collection first, then import it there and capture that page to combine them. This file-based workflow also works with the Chrome package, whose shared engine deliberately uses the same page context and origin-local storage. Nothing is uploaded or synchronized to a service. Do not use site-local storage as a confidential archive. If storage is unavailable, Nous keeps the collection in memory and asks you to save it before navigating.

Collections now use a compact version 3 file with shared contexts/attribution, while version 2 imports remain supported. Source record IDs survive saving and loading; combined historical revisions use version IDs with a stable sourceId. Conflicting capture IDs and cyclic imported graphs are rejected rather than silently merged.

Combined duplicates retain per-capture source context and any differing fields in `recordChanges`/`absentRecordFields`, applied relative to the retained record. Additional observation fields are preserved even when their URL and selector match the primary observation.

Default retention is 10 pages, 5,000 saved records and approximately 1.5 MB, estimated conservatively using serialized UTF-16 characters. Limits are configurable to 1–50 pages, 10–20,000 records and 0.01–4 MB. The Records setting also extends the live working window above its 3,000-record minimum; smaller retention settings keep that live minimum. Existing maximums are unchanged. Oldest captures are removed first; a single oversized capture is truncated and records an `omitted` count. Clearing captures affects only Nous's collection for this origin, not website data or the existing resource Back history. Imports are capped at 4 MB and checked for expected schema/fields; they are observations, not signed evidence.

## Boundaries and device checks

Only the current rendered document, accessible open Shadow DOM, accessible same-origin frames, declared metadata/CSS and browser-exposed resource timing are read. Content discovery never fetches an asset, executes embedded configuration, starts playback, forces lazy loading, scrolls, crawls links or bypasses access controls. Existing **Open**, **Peek/Preview** and **Reveal → Scroll to** remain explicit user actions with their existing behavior.

Public availability cannot be proven by a generic DOM inspector. Known session/private routes and regions, editable controls and explicit private markers are excluded conservatively, but arbitrary site-specific access rules are not detectable. Run capture on public pages you intend to preserve. Closed Shadow DOM, inaccessible frames, canvas-only text, virtualized/unloaded comments and CSS-only text are unavailable. An open shadow root attached without an observable DOM change may require Rescan. Performance entries describe what the browser recorded, not what rendered or who owns it.

Extraction is bounded; the inspector reports limits rather than claiming complete coverage. See [graph architecture and limits](../accuracy/ARCHITECTURE.md) and [current capture-pipeline checks, measurements and unresolved device work](../capture-diagnostics/REPORT.md). See the [scoped physical Safari report](../safari/PHYSICAL_VALIDATION.md) for completed checks. CSV/TSV/Markdown/HTML exports were not independently verified on-device; later status styling, large-page performance, file import, background/resume, SPA transitions and other site/security conditions remain separate device work.

Developer **Elements → Live workspace** edits only the live document. Subsequent captures and extracted records carry `locally-modified-live-dom` provenance; saved originals stay unchanged. [Editing, undo lifetime and safety limits](../workspace/USAGE.md).
