> Historical 2.0 architecture. Graph/schema changes and limits: [Nous 2.1](../accuracy/ARCHITECTURE.md). Current observation/capture diagnostics and rendered-text fallback: [Nous 2.2.1](../capture-diagnostics/REPORT.md).

# Content and attribution implementation

Nous remains one standalone IIFE with the original scanner, resource categories, deduplication, preview routing, Reveal, Sources, settings, geometry and Back stack. Version 2.0 adds a separate bounded content engine and a Content view inside the same shadow-root inspector. There are no runtime dependencies, requests, servers or new extension permissions.

## Source and packaging

| Source | Responsibility |
| --- | --- |
| `content/engine.js` | Rendered traversal, records, live lifecycle, attribution, redaction, capture storage and exporters |
| `content/adapters/reddit.js` | Reddit document matching, private-route guard, semantic containers and visible fields |
| `content/ui.js` | Content tab, structured rows, filters, captures and export controls using existing Nous helpers |
| `content/panel.html`, `content/panel.css` | Content-only markup and mint/dark styling |
| `Nous_Source.js` | Shared inspector plus generated content blocks and focused integration with the existing scanner |
| `build.cjs` | Synchronizes marked content blocks, then follows the existing line-joined bookmarklet/preview workflow and Chrome engine build |

Edit the files in `content/` for those generated blocks. `node build.cjs` updates `Nous_Source.js`, `Nous_Bookmarklet.txt`, both payloads in `Nous_Preview.html`, `chrome-extension/nous.js` and its source hash. `python3 chrome-extension/package.py` runs the same build and creates the deterministic ZIP/checksum. Missing markers fail the build. The resource scanner outside those blocks remains in `Nous_Source.js`.

No module loader runs on the inspected page. Definitions are bundled into the IIFE; the controller, storage reads, extraction and observers activate only when Content is first opened. The old scanner still caps at 2,500 resource records. Adding this feature increases distribution size; it is not a byte-size-neutral change.

## Record and relationship model

```js
{
  id, parentId, kind, category, value,
  sourcePageUrl, sourceDocumentUrl, canonicalUrl, capturedAt,
  sourceElement, framePath, permalink, availability,
  attribution: { classification, confidence, explanation, evidence, subject: null }
}
```

Optional fields retain links/media (`href`, `caption`, `mediaType`), declared timestamps (`datetime`), visible author labels (`username`, `displayName`, `profileUrl`), metadata (`property`, `schemaType`, `structured`) and resource details. `capturedAt` is the observation/capture time, distinct from a public declared timestamp. Canonical URLs and permalinks resolve against the owning document. A separate frame path records the same-origin frame chain. Selectors are bounded diagnostic locators, not guaranteed unique replay selectors; `::shadow` records crossing an open root.

Semantic containers and fields are separate records, avoiding repeated article/body text dumps. The nearest semantic ancestor supplies `parentId`, including through open Shadow DOM. JSON-LD remains parsed structured data; microdata, Open Graph and other document metadata retain their declared names. No script or player configuration is executed. Visible text extraction uses a bounded text walker with private/visibility checks, rather than `document.body.innerText`.

Deduplication uses kind, category, value, permalink, semantic parent, href, metadata property and structured value. Distinct comments/parents are retained even when their text matches. Duplicate DOM observations are attached to the retained record (up to eight per row). Captures namespace IDs; combination deduplicates resource observations across pages and content with matching semantic/permalink identity, retains up to 50 contributing capture observations per row, and remaps retained parent IDs. Changed content remains a separate observation. Limits or category filters may omit a referenced parent.

## Categories and confidence

The eleven categories are Primary page content, User-generated content, Navigation, Metadata, Media, External references, Advertisements, Interface elements, Background application resources, Authenticated-session infrastructure, and Unknown or unattributed resources. They are heuristic descriptions of context, not a claim of ownership.

High confidence means a concrete element/declaration supports the stated observation; medium means structural or URL context supports a classification; low means attribution is unresolved. A high-confidence embedded image reference does not establish that it rendered, who created it, or whose avatar it is. Metadata is a declaration, not a verified fact. Every attribution keeps `subject: null`; Nous does not correlate identities or assign infrastructure/avatars to a page subject.

The original scanner gains inexpensive attribution fields without changing its resource selection, order or exact values. Content can enrich those observations using an existing visible DOM reference: embedded media/link, site/interface reference, site-associated technical declaration, different-origin dependency, advertising/analytics marker, session-shaped endpoint, timing-only background observation or unknown ownership. Explanations state the evidence and uncertainty. Timing is neither a complete network log nor proof of rendering. The original resource list is a snapshot until Rescan; Content's live observer does not intercept network requests.

## Adapters

An adapter factory returns the following small interface; the generic engine remains responsible for traversal, visibility, private-region checks, relationships, caps and exports:

```js
{
  name: 'Platform',
  matches(doc) { /* match this rendered document */ },
  restrictedDocument(doc) { /* optional conservative private-route guard */ },
  identify(element) { /* {kind, category} for a post/comment, or null */ },
  field(element) { /* author, community, score, post-title, body, etc., or null */ }
}
```

Register factories in `contentCore()` in `content/ui.js`; add their source to `build.cjs` before the engine. Adapters must only read current DOM, never fetch, click, expand or infer hidden state. Reddit handles visible modern `shreddit-*` and common legacy/test selectors. This is a heuristic adapter, not a permanent contract with Reddit's changing markup. Generic forums/blogs use semantic HTML, common post/comment markers and Schema.org fields without requiring an adapter.

## Dynamic lifecycle and limits

MutationObserver watches only supported attributes, child/text changes and media load/error events. Dirty subtrees are rescanned after 250 ms, using `requestIdleCallback` with a 600 ms timeout when available; more than 32 dirty scopes becomes a bounded full pass. Privacy-marker changes force a full reassessment, including frame restrictions. Removed/replaced nodes are removed incrementally. Incremental work reuses its document/shadow-root observer rather than adding overlapping subtree observers; negative permalink lookups are cached for semantic containers. Full extraction stops at its record limit and reserves metadata first. Visibility/style, private ancestry, selectors and permalinks are cached per pass. No polling runs.

Push/replaceState wrappers and popstate/hashchange events recognize SPA transitions; owned wrappers are restored on pause/close without overwriting a later site's wrapper. A hidden document disconnects its DOM observers and cancels pending work; resuming schedules a fresh pass. Leaving Content, disabling Live or closing Nous disconnects work and frame listeners. Close also discards retained DOM/controller data. History wrappers installed by a later script may still hold an inert wrapper, which cannot be removed from that script's closure.

| Bound | Limit |
| --- | --- |
| Elements visited per full/incremental pass | 15,000 |
| Current content records / payload characters | 3,000 / 600,000 |
| Value characters / text nodes per text read | 20,000 / 2,000 |
| Metadata declarations per document / JSON-LD input characters | 200 / 200,000 |
| Frames per pass / frame nesting | 20 / 3 |
| Observed roots / combined traversal nesting / ancestry | 64 / 6 / 64 |
| Sibling positions indexed per pass | 15,000 |
| Resource attribution reference-index elements | 10,000 |
| Rows initially rendered / pagination increment | 60 / 60 |
| Collection defaults | 10 pages / 5,000 records / ~1.5 MB |
| Collection maximums / import file size | 50 pages / 20,000 records / ~4 MB; 4 MB file |

Limit warnings are exposed in the inspector/export statistics. Omission counts are lower bounds when traversal stops early; no second pass counts unseen records. Retention evicts oldest captures before truncating a single capture, using bounded binary-search sizing. About-blank same-origin frames can be read if accessible; their context is described by frame provenance. Invalid markup, invalid metadata, inaccessible CSSOM/frame documents and storage errors are isolated so other sources can continue.

## Preservation and session data

Form values, editable content, recognized chat/inbox/account/session regions and explicit private markers are excluded. Known private page routes and Reddit private/saved/history routes get availability placeholders. These rules reduce accidental collection but cannot determine every site's publicness or replace access control. Closed shadow roots, cross-origin restrictions and authentication are never bypassed.

Redaction happens in Content exports/copies, collections and bulk resource copy/export, preserving ordinary resource URLs exactly while replacing recognized authentication material. It covers named token/session/signature keys, URL credentials, contextual private-path/query IDs, nested redirect URLs, encoded keys, recognized JSON parameters, Bearer values and JWT-shaped strings. CSV/TSV cells are quoted, escaped and guarded against common spreadsheet formula prefixes. Redaction can make signed URLs unusable and cannot identify arbitrary opaque secrets. Individual resource URL Copy and raw Sources Copy intentionally remain exact; see the [usage warning](USAGE.md#copy-and-export).

Collections use a separate `__nous_content_captures_v2` key, never a scan of site storage or cookies. Only that key is read/written, after Content activation or explicit capture actions. Persistence is origin-local and visible to the site's own scripts. Cross-origin transfer is an explicit collection file import/export; there is no remote/global store, crawling or surveillance. Imports whitelist fields and valid source URLs, strip sensitive/prototype keys, bound sizes and namespace new captures; imported provenance remains unverified.

The raw source, media URLs and original resource inspection behavior stay available. Existing explicit Peek may load an embed or use its existing permitted fallback; the Content extractor never invokes that fallback to discover content. Tests distinguish engine behavior from browser/device restrictions and do not certify universal publicness, playback, authorship, rendering or forensic authenticity.
