# Workbench architecture and decisions

The repository assessment below records the original 2.3 starting point. In 2.6.4, extensions use an isolated parent inspector, protected extension-origin Extract document, static worker and extension-owned rule repository. See [current persistence and isolation design](GLOBAL_LIBRARY.md) and [verification](GLOBAL_LIBRARY_REPORT.md).

## Repository assessment

The standalone Nous IIFE owns scanner records, URL resolution/deduplication, resource tabs, Peek/Sources/Reveal, settings, inspection Back history and lifecycle. Content is a lazy module with incremental observation, adapters, attributed records, compact version-3 history, version-2 import and five redacted export formats. Media is a separate readable module embedded by the same no-install build. The Chrome launcher wraps the entire source in MAIN world using only activeTab/scripting. No framework or package-install workflow is present.

The feature branch starts at cf000ad (Content capture diagnostics, PR #14), preserving those fixes. PR #14 subsequently merged; fetched main e2ff7f8 has the same file tree as that tested base, and the workbench review targets main. It adds an Extract view beside Content. It does not replace scanner, Content, media, export or storage subsystems. The root README remains two sentences; operating details live here.

## Module boundaries

| File | Responsibility |
| --- | --- |
| workbench/rules.js | Unified definitions, presets, limits, validation and schema-version enforcement. |
| workbench/sources.js | Bounded source adapters, privacy-filtered snapshots and pooled original-record provenance. |
| workbench/vendor/jsonpath.js | Pinned JSONPath-Plus path parser/traversal with evaluation removed; license/update notes accompany it. |
| workbench/compute.js | Independently testable worker kernel: regex/JSON traversal, normalized results, duplicate marking, transformations and stage snapshots/actions. |
| workbench/engine.js | Inert DOM/XPath preparation, yielded traversal, Worker execution, timeouts, aborts, feature fallback and cleanup. |
| workbench/storage.js | Validated persistence facade; extension-wide repository or explicitly labeled site/session fallback, migration and change subscriptions. |
| workbench/repository.js | Privileged serialized, versioned rule/pipeline storage, stale-edit checks, import deduplication and migration receipts. |
| workbench/private-host.js, extension/ | Protected Extract document, source/runtime transport, storage events and bounded page-player evidence. |
| workbench/export.js | Map to native Content records/captures; reuse sanitization/export; safe value-oriented and HTML interchange. |
| workbench/ui.js, panel.html, panel.css | Lazy compact view, controls, stage/result inspection, selection, libraries and explicit save/download actions. |
| workbench/config.schema.json | Documented version-1 configuration interchange; runtime validation is authoritative. |

## Data and provenance

Sources are snapshots, not live objects. DOM sources distinguish rendered text from filtered live HTML; neither claims original HTTP response bytes. Resource, Content and collection sources are compact reconstructions with original record/parent IDs and pooled source URL/time/category/attribution. JSONPath paths and regex character ranges resolve back to these contexts. Cross-record regex matches retain only the source-summary context because no single record establishes their provenance. HTML rules carry inert-snapshot selectors; text offsets explicitly refer to captured UTF-16 text.

Results preserve originalValue while transforms replace value. The matching rule, source type, path/location, timestamp, source attribution and uncertain user-match classification remain inspectable. Duplicate values are marked without collapsing unrelated records until a user requests dedupe. Merged origin previews are bounded at eight with an explicit omitted count. Saved results enter the existing Content capture graph; there is no parallel result-history database.

Action stages are computation descriptors, not kernel side effects. The interface executes Save/Export at their intermediate stage only for an explicit Run. Live evaluation never saves or downloads. Exported snapshots include completeness, stage counts and rule/source metadata unless the user excludes attribution.

## Safety and lifecycle

A worker contains only trusted checked-in function bodies: a bundled static worker for extension pages, or the existing Blob worker for standalone execution. Patterns, documents and stages cross as data. No eval, Function constructor, remote script, script-expression JSONPath, backend or tracking is introduced. The global library adds only the `storage` permission to existing `activeTab`/`scripting`. Upstream JSONPath's evaluators are physically removed and path-expression operators rejected; the maintained path-selection implementation is vendored deliberately, not fetched at runtime. Normal builds require only the repository's existing Node/Python commands.

Untrusted HTML is parsed into an inert document and never adopted into the active inspector. Interface values use textContent; exported HTML is escaped/static with a restrictive CSP. Existing Content privacy/access checks are exposed by two narrow helpers for source capture. Source cloning counts attribute/tag/text data before retaining it, bounds attributes per element and exposed JSON documents, and refreshes document privacy checks between yielded batches. An actively inspected same-origin Peek frame is retained while the workbench uses it. Central redaction sanitizes values, regex groups/context, provenance and saved results. Existing exact raw resource/Sources Copy behavior remains intact.

Each run supersedes/cancels the previous one. Abort signals cover source capture, DOM preparation and worker execution. Tab changes/backgrounding cancel active work; full close destroys workers and clears source/result/input buffers. Owned Worker/download URLs are revoked through existing lifecycle controls. Source snapshots are acquired on capture/run; the private extension library and document initialize with Nous. Storage synchronization uses browser events, and view synchronization observes only inspector state. No new page-content polling loop is installed. Query caches are cleared after each JSONPath evaluation.

Bounds and yielded traversal protect normal large captures. Worker computation is terminable; native parsing/query calls are bounded but not interruptible. Stage snapshots are intentionally retained for inspection, so the memory cost grows with retained values/stages within the documented caps. A browser heap measurement and physical iOS responsiveness remain separate validation work. See REPORT for measured browser timings and package growth.
