## Unreleased — release reliability

- Publish Safari, browser and Android downloads independently after their own validation and shared release-safety checks. Add per-platform readiness and read-only existing-build/public-download audits; preserve exact-tag provenance, checksums and existing release bytes.
- Fix the Android smoke harness retaining a destroyed Activity after emulator display reconfiguration. Use lifecycle-aware setup, a recreation-safe loopback fixture and two forced Activity recreation checks while retaining real toolbar/worker/extraction/capture assertions and existing timeouts.
- Detach the Android WebView before destruction. Keep the published v2.6.6 tag/assets, Safari engine, application permissions and signing requirements unchanged.

## 2.6.6 — Pixel refinement (unreleased)

- Apply Pixel and interface mode updates consistently inside the protected Extract document. Recover missed view notifications through authenticated, coalesced context refreshes without rebuilding fields or exposing rule data. Version/fingerprint bundled private-view assets.
- Give Pixel sage/forest navigation and actions, pale green alternate rows, butter utilities and muted rose exports while retaining cream/plum, restrained lavender, readable technical text and semantic statuses. Other themes retain their existing rules.
- Add missed-notification, strict private-URL, cache-fingerprint and real extension draft-preservation regressions. Document the theme palette, usage boundaries and a reusable handoff prompt; regenerate shared distributions. Physical Safari review remains separate from desktop engine tests.

## 2.6.5 — Focus Editor (unreleased)

- Fix Safari touch completion on pointer release, retain keyboard Cancel semantics and consume delayed clicks so Done/Cancel cannot tap through the restored inspector.
- Add an optional Pixel theme using locally bundled Thalamark typography/art, raised controls, stepped frames and reduced-motion-aware busy indicators. Add grouped quick actions backed by existing Nous controls; preserve mobile Focus Editor, native selects and interface-mode boundaries.
- Refine the Safari Peek header into a single compact URL/action strip. Keep Copy, Open, Inspect, Close and resizing; make full source and attribution details available through the eye button. No engine, permission or saved-data changes.
- Add one shared, in-place editor for Nous text controls, enabled automatically on mobile/touch-first devices with an optional Settings override. Preserve desktop inline editing.
- Use actual Visual Viewport geometry, safe-area padding, native control attributes/events, composition-aware completion and Done/Cancel/native-dismissal handling. Retain panels, selections, scroll and original fields while editing.
- Coordinate the protected Extract iframe through private editing-state/viewport messages without exposing rule text or keyboard events to the inspected page. Rebuild shared distributions and add focused mobile/browser regressions. Physical Safari keyboard verification remains separate from emulation.

## 2.6.4 — Global extraction library (unreleased)

- Store custom rules and pipelines in extension-owned local storage with live cross-tab/window updates, serialized writes, conflict detection and schema validation.
- Run the extension inspector in an isolated world, with the existing Extract UI in a protected extension-origin frame and static worker; keep page-only player discovery in a separate bounded read-only collector.
- Migrate encountered legacy site configurations with deduplication, conflict preservation and acknowledgement before removing unchanged site copies. Preserve v1 JSON interchange and immutable built-ins.
- Label global, site-local and session-only storage without changing the Extract layout. Bookmarklets and the standalone WebView retain their documented fallback.

## Additional distributions (unreleased)

- Add Firefox desktop/Android MV3 packaging around the existing engine; explicit unsigned XPI and optional Mozilla unlisted signing.
- Add a minimal native Android WebView browser with a Nous toolbar button, system file pickers and bounded local export handling. Separate unsigned release and development-signed debug APKs; optional owner signing.
- Add a fully encoded universal bookmarklet alongside the existing Safari-tested transport.
- Build, test and attach actual packages/checksums on future version tags through the existing release publisher. Existing platforms and engine remain unchanged.

# Draft on Nous 2.6.3 — Compare, Audit and Learn

- Add optional comparison of original saved captures, with explicit coverage/matching uncertainty, Before/After values and existing sanitized comparison copying.
- Add a local, bounded audit of the displayed Sources text. Show exact, unmasked matched values with reasons and source locations; preserve the existing raw Copy and sanitized export behavior.
- Add an independent contextual Learn toggle with built-in explanations and explicit unknowns. See [draft usage, screenshots and limits](docs/interface/INSIGHTS_DRAFT.md).

# Nous 2.6.3 — Video downloads

- Add Download alongside existing video preview actions. Hand direct file URLs to the browser unchanged, without buffering remote videos or starting playback. Preserve the browser’s native Save/Share fallback when direct saving is unavailable.
- Keep manifests, segments, embedded players, protected media and MediaSource streams distinct from downloadable video files. Support identified ordinary Blobs and bounded embedded video data using existing inspection and cleanup.

# Nous 2.6.2 — Peek controls and interface polish

- Add a compact Peek-only header chevron that collapses/restores the website/Developer controls, toolbar, tabs/Settings, search and resource heading together. Give the recovered space to the list while preserving its nodes, category, search, selection and scroll; keep Peek selection, scrolling and resizing available. Closing Peek restores the normal interface.
- Reuse actual pressed/expanded states for persistent button highlighting, including Elements search/workspace, options, picker, window controls and Notes rename. Add brief delegated press feedback for single actions, with touch hover cleanup and existing theme colors.
- Refine only default Light/Mint through central palette tokens: deeper mint/ink, distinct surfaces and stronger separators while retaining white content areas. Leave alternative base palettes intact.
- Preserve PR #29 gestures, Notes, Inspection Lock, data and all engines; regenerate bookmarklet, preview, Chromium/Orion and native iOS distributions at 2.6.2. See [before/after screenshots and verification](docs/interface/PEEK_POLISH.md).

# Nous 2.6.1 — Developer interface refinements

- Make the non-interactive brand/header and source/status row usable resize surfaces; protect controls, coalesce movement into animation frames, suspend Nous live observation/rendering during gestures, add gentle release snaps and retain deliberate heights across temporary viewport and advanced-view changes.
- Add Developer-only Nous Notes beside the mode switch: a compact plain-text dropdown with numbered pages, named volumes, bounded per-site storage and automatic saving. Preserve unsaved drafts when storage is unavailable or changed elsewhere; exclude the notebook from captures and Sources.
- Add temporary Inspection Lock with a transparent page shield, instant unlock and keyboard-focus protection. Keep Nous controls, scrolling and Elements picking available; release the lock on Standard mode, minimize or Close.
- Preserve existing workflows, themes, permissions, captures and exports. Rebuild bookmarklet, preview, Chromium/Orion ZIP and iOS Safari resources/IPA at 2.6.1; see [usage and actual verification](docs/interface/REFINEMENTS.md).

# Nous 2.6 — Live Workspace

- Extend Developer Elements with explicit text, child HTML, attribute and inline CSS editing, element duplication/removal, Undo/Redo, conflict-aware Reset and exportable JSON modification history. Standard remains the default and saved captures remain read-only.
- Display supported generated pseudo-elements as virtual tree nodes; expose CSSOM content/properties and explicit unsupported/unavailable states without claiming exact painted text or geometry.
- Bound edit inputs, subtree traversal, retained nodes/bytes and history. Reject executable/private/form/custom/embedded editing targets and unsafe pasted markup; retain original node identities for feasible restoration and never overwrite newer conflicting page state.
- Distinguish current local DOM modifications from saved original observations, including later captures, collection round-trips, retrospective interpretation and exports. Closing releases undo references while leaving explicit edits and a minimal per-document provenance marker in page memory.
- Rebuild bookmarklet, preview, Chromium/Orion and iOS Safari runtimes, Chrome ZIP and unsigned iOS IPA at 2.6.0. Add native DOM/CSSOM, mobile, provenance/export, lifecycle and performance fixtures; see [verification and device limits](docs/workspace/REPORT.md).

# Nous 2.5 — Standard and Developer modes

- Preserve the complete pre-change interface at release/tag [`v2.4.0-full-interface`](https://github.com/JellyFangThunderBucket/Nous/releases/tag/v2.4.0-full-interface), commit `502958e`.
- Default to Standard: resource discovery/search, Content captures/collections, predefined extraction, result inspection, Copy, Peek, Reveal and all exports. Place the labeled Developer mode switch at the upper right, retaining it in short/compact layouts.
- Developer mode reveals Elements, Sources, custom Regex/CSS/JSONPath/XPath rules, pipelines, technical categories, control customization and advanced diagnostics. Keep all engine capabilities bundled; interface exposure is separate from future capability availability.
- Switch through a single engine without rescanning, clearing data or rebuilding workbench controls. Retain drafts, results, selections, captures, rules, themes and existing visibility preferences; cancel in-flight extraction safely. Save the mode in the existing per-site preference store and explain storage failures.
- Regenerate bookmarklet, preview, Chromium/Orion package and local iOS resources; update native/web versions to 2.5.0. Rebuild the iOS IPA using the macOS workflow. Physical Safari/Orion and signed-device validation remain separate from Chromium fixtures and Xcode compilation.

[Usage and architecture](docs/interface/MODES.md) · [Verification and package report](docs/interface/REPORT.md).

# Unreleased — Native iOS Safari extension

- Add a dedicated Manifest V3 Safari Web Extension inside a minimal SwiftUI app. Its native Safari menu action launches the identical local Nous engine, with only `activeTab` and `scripting` permissions.
- Add an iPhone/iPad Xcode target, verified unsigned device IPA packaging and a macOS GitHub Actions artifact containing `Nous.ipa`, its checksum and build metadata. Document signing both the app and embedded extension, website access and signing-service limitations.
- Preserve all existing browser builds byte-for-byte; verify launcher errors/fallbacks, package integrity and shared-engine regressions. Native Safari registration and execution still require a signed physical-device check.

[Installation and signing](ios-safari/README.md) · [Build and verification report](docs/safari/IOS_EXTENSION.md).

# Unreleased — Peek dark text-preview contrast

- Match Peek's canvas background to Dark and Dracula so the read-only text fallback stays readable. Preserve Light, embedded pages, content and existing controls.
- Reproduce the reported low contrast; verify theme switching, preview safety and all build variants. Regenerate bookmarklet, preview and Chrome package.

[Before/after and verification](docs/peek-contrast/README.md).

# Unreleased — Dracula theme

- Add Dracula as the only new Theme option in Settings, using the official palette with persisted per-site selection and color-only Elements syntax spans.
- Preserve layout, existing themes, accent preferences, controls and all engines; regenerate bookmarklet, preview and Chrome distributions.

[Preview, attribution and verification](docs/themes/DRACULA.md).

# Unreleased — Compact Elements layout

- Match Eruda's compact layout with one icon toolbar, optional search/details, an options menu, tighter HTML-style rows and one breadcrumb strip. Keep Nous's colors and all existing actions.
- Wrap long attributes within the mobile tree; preserve warnings, source context, capture/copy behavior, privacy and existing engine logic. Regenerate bookmarklet, preview and Chrome builds.

[Current screenshots, verification and package sizes](docs/elements/COMPACT.md).

# Unreleased — Expandable Elements inspector

- Add an integrated read-only Elements tab with expandable DOM nodes, progressive subtree expansion, child paging, selector/text search, picking, highlights, breadcrumbs, sanitized attributes/copying and common computed styles.
- Support accessible open shadows/same-origin frames and saved capture structure. Keep private/closed/inaccessible contents unavailable, preserve existing panels and add a Settings visibility switch.
- Adapt Eruda Elements node labels/breadcrumbs with MIT attribution and embedded notice; retain the standalone architecture with no new runtime dependencies or permissions. Regenerate all distributions and verify lifecycle/limits in mobile light/dark browser fixtures.

[Usage and limits](docs/elements/USAGE.md) · [Source/architecture attribution](docs/elements/ARCHITECTURE.md) · [Verification and package measurements](docs/elements/REPORT.md).

# Nous 2.4 — Capture Fidelity Engine

- Preserve bounded public DOM structure, rendered text, metadata/JSON-LD, resource references and timing alongside original Content observations.
- Add nine versioned local interpreters, immutable originals, replay revisions, collection v4 interoperability and optional capture-integrity diagnostics. Retain existing v2/v3 imports.
- Extend existing exports with inert HTML and self-contained ZIP capture packages; distinguish references/candidates from acquisition and verified downloads. Keep credential filtering, privacy boundaries and existing scanner/Peek behavior.
- Regenerate bookmarklet, preview and Chrome distributions. Physical Safari/Orion validation of this new engine remains outstanding.

[Architecture and bounds](docs/fidelity/ARCHITECTURE.md) · [Usage](docs/fidelity/USAGE.md).

# Unreleased — Video discovery before playback

- Read video/source declarations from inert HTML code examples and deferred templates, including syntax-highlighted code in open Shadow DOM. Distinguish source declarations from loaded or played media.
- Prioritize exposed media declarations within the existing Shadow DOM scan budget; refresh current-page resources when entering Video so newly rendered examples are included.
- Preserve exact URL Copy, native sources, manifests/segments, privacy exclusions and existing Peek controls. Discovery initiates no media load, playback or fetch.
- Add a local MDN-style pre-playback reproduction and regression fixtures. Direct live MDN access is blocked in the test environment; a physical Safari recheck remains necessary.

[Reproduction, verification and bounds](docs/media/PREPLAY_DISCOVERY.md).

# Unreleased — Semantic workbench status feedback

- Record the user's physical Safari validation of build 72e9000 on iPhone 17 Pro Max / iOS 27.0, including repeat-confirmed capture persistence and the retrieved Source Sans Pro Bold TrueType font. Scope the report to completed checks; CSV/TSV/Markdown/HTML exports remain unverified on that device.
- Give workbench errors a red icon/label, warnings amber, successful operations green and informational messages neutral styling, with contrasting light/dark palettes and accessible text.
- Preserve previous successful results, selection and expanded inspection after extraction failures. Regenerate shared source, bookmarklet, preview and Chrome distribution and add focused regression/contrast checks.

[Physical-device record](docs/safari/PHYSICAL_VALIDATION.md) · [styling and verification](docs/safari/STATUS_STYLING.md).

# Unreleased — Safari bookmarklet URL encoding

- Preserve JavaScript through actual javascript: URL decoding by escaping percent signs and fragment delimiters; guard exact source round-trip during packaging.
- Regenerate the bookmarklet and preview Copy payload. Preserve the byte-identical local engine and Chrome package.
- Add actual URL-activation regressions and rerun every affected bookmarklet suite; physical Safari/Orion retesting remains necessary.

[Reproduction, corrected installation and verification](docs/bookmarklet/URL_ENCODING.md).

# Nous 2.3 — Programmable Extraction Workbench

- Add the compact Extract view with unified regex, CSS, safe JSONPath and native XPath rules against explicit local source snapshots; inspect actual values, groups, offsets, paths, uncertainty and original provenance.
- Ship editable URL/identifier/markup/media/metadata presets; validate, save, duplicate, rename, categorize, import and export personal rules and pipelines with version-1 interchange.
- Add bounded transformation pipelines, intermediate counts/inspection, search/sort/selection, duplicate evidence, native Content capture saves and six redacted export formats, including safe static HTML and value-only options.
- Isolate regex in cancellable, timed workers; support explicit restricted-browser degradation, inert HTML parsing, formula-safe CSV/TSV and existing sensitive-parameter redaction. Preserve resource discovery, media, Sources, Peek, Reveal, history, settings, collection compatibility and Chrome permissions.
- Regenerate bookmarklet, preview and Chrome 2.3.0; include pinned MIT JSONPath-Plus path selection, license notices, regression fixtures, examples, performance measurements and documented iOS/Orion device checks.

[Workflow and limits](docs/workbench/USAGE.md) · [architecture](docs/workbench/ARCHITECTURE.md) · [executed checks and package costs](docs/workbench/REPORT.md).

# Nous 2.2.1 — Content capture diagnostics

- Reproduce title-only extraction on a hydrated custom-element document with visible text and an empty saved collection; distinguish live observation provenance from explicit saved captures.
- Recover uncovered rendered text-node ranges in the existing incremental traversal, with selectors, method labels, confidence and existing privacy filters. Preserve structured ownership and duplicate behavior.
- Observe document/stylesheet readiness and drain queued mutations before capture. Report evaluated/rejected elements, rejection reasons, rendered character counts, methods, access boundaries and errors.
- Explain empty collection exports and metadata-only captures. Retain captures in memory on storage failure and restore previous history when a new capture cannot fit its provenance limits.
- Refresh bookmarklet, preview and Chrome 2.2.1 without changing collection/schema compatibility, media functionality or permissions.

[Pipeline audit, actual test results and live-site limitations](docs/capture-diagnostics/REPORT.md).

# Nous 2.2 — Media resolution

- Extend existing Video discovery with deferred attributes, inert configuration literals, declared metadata, accessible players, open roots, bounded base64/data references and session-local Blob evidence; preserve exact URLs and discovery provenance.
- Add explicit Peek native playback/metadata, bounded HLS/DASH inspection, variants/tracks/segments/encryption declarations, selected-manifest Sources and sanitized Copy details. Keep segments distinct from complete videos and gate manifest playback on native capabilities.
- Respect CORS, private/session boundaries and existing access controls. No discovery reads, autoplay, extracted-code execution, key/license reads, page-owned buffer manipulation, new dependencies or extension permissions.
- Cancel stale work and revoke only inspector-owned preview URLs; bound parsing/decoding and report partial results. Keep native Content collections, imports, exports and the existing export schema compatible.
- Regenerate bookmarklet, HTML preview and Chrome 2.2.0; add generated media fixtures, four-entry-point regressions and measured package/performance costs.

[Media workflow, executed checks, costs and limitations](docs/media/REPORT.md) · [installation](docs/content/USAGE.md). Earlier entries retain their historical wording.

# Unreleased — Remove Base Camp

- Remove the toolbar action, visibility setting, handoff/share logic, companion application, installation guide and dedicated tests.
- Keep native Content captures, collections, import/export and privacy protections; regenerate all distributions without replacement controls or layout changes.
- [Current regression checks and size reduction](docs/cleanup/REPORT.md).

# Nous 2.1 — Accuracy and integrity

- Repair Reddit canonical evidence and post/comment permalinks; retain rejected declarations and uncertainty. Resolve flat replies by declared public parent identity and expose missing/cyclic relationships.
- Restrict authors to supported content contexts, excluding navigation, avatars and controls. Classify Wikipedia headings, navigation, accessibility helpers, promoted posts, known first-party hosts and timing-only resources more accurately.
- Extract each semantic text owner once, retain genuinely repeated paragraphs and distinct replies, and merge mirrored comment observations. Keep source IDs stable across rescans/hash navigation and detect recycled public identities.
- Replace synchronous traversal with resumable batches, coalesced dirty scopes and indexed invalidation. Process JSON-LD as bounded queued work, prioritize rendered primary content, and reuse existing configurable working/retention limits.
- Factor collection context and attribution into version 3 tables with version 2 import support; retain extra provenance, graph versions and observation history. Reject conflicting IDs, invalid references and cycles.
- Reduce repeated export text and JSON whitespace; preserve full CSV/TSV values and extra fields. Expand sensitive-parameter redaction across all five formats, legacy resource files, bulk Copy and Base Camp share/download.
- Recheck current private/hidden boundaries before exporting or capturing live records. Cancel queued cursors, timers and observers on pause/background/close; expose partial coverage, truncation and uncertainty.
- Repair the current-main merge regression that removed Content and unwired Base Camp, retaining its existing controls and private file handoff. Rebuild bookmarklet, preview and Chrome 2.1.0 without new permissions or runtime dependencies.

[Reproductions, before/after measurements, tests and remaining limitations](docs/accuracy/REPORT.md) · [current usage](docs/content/USAGE.md).

# Nous 2.0 — Content and provenance

- Add Content beside the existing resource tabs: rendered article/post/comment records, parent-child relationships, visible authors, timestamps, scores, links, media captions and declared JSON-LD/Open Graph/Schema.org metadata.
- Add a generic semantic extractor and a modular Reddit adapter. Hidden/restricted/unloaded content is identified where observable; its unavailable text is not retrieved. Open Shadow DOM and accessible same-origin frames retain provenance.
- Observe changes only while Content is active, using debounced incremental extraction, SPA events, bounded traversal and manual Rescan. No discovery fetches, playback, forced lazy loading, crawling or identity correlation.
- Classify resources with supporting evidence and uncertainty. Distinguish content embeddings, site/interface references, technical dependencies, analytics, session infrastructure, background timing and unknown ownership without assigning a page subject.
- Add record/category copy, five export formats, category/technical filters, sensitive session/URL redaction and spreadsheet-safe CSV/TSV. Preserve exact individual resource Copy and raw Sources Copy as explicit inspection controls.
- Add explicit per-origin captures, individual/combined inspection, cross-page deduplication, collection file import/export, clear and bounded retention. No cross-origin storage service is introduced.
- Bundle readable modules through the existing build into the 2.0 bookmarklet/preview and 2.0.0 Chrome package; retain old Video/font discovery, Peek, Sources, Reveal, settings and resource Back history.
- Add local fixtures, engine/UI/regression checks and measured desktop performance/size evidence. Keep the README short; document installation, schema, architecture, privacy boundaries and limitations separately.

See [usage](docs/content/USAGE.md), [architecture](docs/content/ARCHITECTURE.md) and [actual test results](docs/content/REPORT.md). Physical iPhone Safari and real desktop extension installation remain explicit device checks; no stable tag or release publication is implied.

# Nous 1.6 — Personalize (release candidate)

- Add Customize controls inside the existing Settings panel using its existing rows and switches. Show or hide optional toolbar, Peek, navigation/window controls and resource tabs immediately.
- Keep all existing controls visible by default. Settings, All, both Close actions and essential navigation remain available; contextual Peek inspection still requires a supported preview.
- Treat hidden categories as presentation preferences: collection, All, search, exports, ordering, deduplication and limits are unchanged. Return a hidden selected category to All, including history restoration.
- Extend existing website-local preferences with sanitized boolean visibility fields. Older values remain compatible; Reset settings restores the complete interface without clearing resources/history.
- Synchronize source, bookmarklet and embedded preview at version 1.6; preserve existing styles, brands, geometry, gestures, Trace and Sources.

See [validation, screenshots and measured costs](docs/personalize/REPORT.md). Physical iPhone Safari remains unverified; this candidate is not approval for stable publication.

# Follow-up — Sources and restricted previews (unreleased)

- Add a read-only Sources tab immediately after Settings, with live page HTML, scrolling, syntax coloring and copy support. Preserve the resource view when switching back.
- Keep working embeds unchanged. For detected blocked same-origin previews, show inert text fetched with normal browser permissions when available; retain Open for the full page.
- Cancel obsolete work and bound fallback size and duration. Do not execute fetched markup or change website security settings.
- Keep existing CSS, scanner, inspection/history, layout, gestures and brand assets unchanged; new styling is confined to Sources. Refresh the bookmarklet and preview payloads.

See [validation and limitations](docs/SOURCES_AND_PREVIEWS.md). Physical iPhone Safari remains unverified.

# Nous 1.5 — Trace (release candidate)

- Show retained discovery metadata in Peek's existing footer, with no new controls, markup, styling, scanner, storage, or requests.
- Keep image/media failures, embed warnings, unsupported-link guidance, and inspection feedback in priority. Ignore stale preview callbacks using the existing selection token.
- Omit unknown discovery metadata. Duplicate resources retain their existing first discovery method; no request-initiator claims are made.
- Refresh the bookmarklet and preview payloads from the updated readable source; exports identify version 1.5. Brand assets and the existing UI remain unchanged.

See [Trace regression report](release/trace/REPORT.md) for validation and limitations. Physical iPhone Safari remains unverified. This candidate is not the approved final release.

# Nous 1.4 — The Refinement Release

- Report a completed live or HTML-only inspection and its resource count in the
  existing status locations. HTML-only results explicitly note that live network
  data is unavailable. Rescan messages now also update the matching Peek status,
  including failures, so an old success message is not left behind. A scan that
  finds only the page title and address says that it found only page details.
- Keep the prior inspection and identify timeouts, blocked scans, and unverified
  redirects as failures. A 12-second inspection timeout releases its controls;
  cancelled or stale work cannot replace a later inspection.
- Retain search, category, pagination and scroll when inspecting the same URL
  again or rescanning. New pages still use the existing five-entry Back history.
- Show the active address with its port, query and fragment where applicable;
  preserve the requested fragment in a successful non-redirected HTML fallback.
- Recognize conventional `rel=preload` resource types and responsive image
  preload candidates in the existing categories, after 1.3's original resources
  and only while the existing 2,500-entry cap has room. Existing per-category
  deduplication and the original ordering before these additions are unchanged.
- Bound the scanner's deduplication set to the existing 2,500 accepted entries
  instead of retaining keys for every additional discarded candidate.
- Update the version in JSON exports and the demonstration's release label.
  Refresh the documentation and add the included regression checks.

The interface markup, styling, icons, panel geometry, touch implementation,
settings, categories and brand assets remain unchanged. Browser and device
verification limits are recorded in TESTING.txt. No external code was added.

## Video and font URL discovery
- Discover video candidates and manifests from existing DOM, JSON/configuration
  text, accessible frames and timing. Exclude segments and audio-only sources;
  show evidence-based status and session-only blobs.
- Discover font-file URLs from accessible CSS/imports, preloads and timing in
  Styles. Preserve CSS bases, declaration details and merged observations.
- Keep full video/font URLs visible and row Copy exact. Regenerate bookmarklet
  and preview with build.cjs; add focused discovery and copy regression checks.

## Reveal on page
- Add a direct Reveal action beside row Copy for HTTP(S) and session URL entries.
- Briefly highlight matching page elements, cycle shared references, and label
  hidden, clipped/off-screen, declaration-only, changed and removed references.
- Keep scrolling explicit, preserve inspection/Peek state, and support accessible
  embedded documents without loading or moving frames.
- Create the floating controls on demand and release highlight tracking after
  2.4 seconds; no new dependencies, observers or discovery requests.
- Rebuild the bookmarklet and embedded preview. Validation, measurements and
  remaining device checks: docs/reveal/REPORT.md.

## Chrome desktop package
- Add chrome-extension/ with a Manifest V3 launcher, matching brand icons and a
  ready-to-extract Nous-Chrome.zip, built from the complete shared inspector.
- Launch or close Nous from the toolbar or shortcut with only activeTab and
  scripting permissions; no automatic content scripts or background worker.
- Keep the source, bookmarklet and preview unchanged; include the Reveal build
  from PR #7 and verify the embedded source hash on every package check.
- Add reproducible ZIP packaging, launcher/desktop fixtures and a real install
  check that reports a skip when browser administrator policy blocks loading.
