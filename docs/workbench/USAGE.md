# Extraction Workbench — Nous 2.5

In **Standard**, choose what to find from the **Find** preset list, select a source and **Run**. Turn on the upper-right **Developer mode** switch for the rule editor, custom methods, pipelines and source diagnostics. Results, selections, saved rules and captures remain intact when switching; Standard runs the chosen built-in preset without applying hidden custom stages. [Modes and persistence](../interface/MODES.md).

Launch Nous on a page, tap **Extract**, choose a source and a preset, then **Run**. Extracted values are individually selectable; expand a result for its full value, rule, offsets/groups or path, source, attribution and timestamp. HTTP(S) values open as links and can use the existing Peek workflow. Copy copies the selected value, with the same export privacy protection as Content.

## Install or update

The [main installation guide](../content/USAGE.md#install-or-update) covers Safari bookmarks and the unpacked Chrome ZIP. Both distributions contain the same engine. Replace the bookmark URL with the complete current `javascript:` line, or extract the new Chrome ZIP into a directory and Load unpacked/reload that directory. Launch only on pages you intend to inspect.

## Choose the source deliberately

| Source | What Nous can read |
| --- | --- |
| Visible page text | A fresh snapshot of readable rendered text, including accessible open roots and same-origin frames; inspector, private/editable regions and protected documents are excluded. |
| Page HTML | A filtered live DOM snapshot, including ordinary hidden markup. It is **not the original response body**, and presence in HTML does not establish public rendering. DOM locations refer to this inert snapshot. |
| Selected page text | Select text on the page before opening Extract. The captured Range is checked against the current document and privacy boundaries. |
| Discovered links / Resource URLs | Compact JSON summaries reconstructed from the existing scanner and resource attribution. These include fields such as type, label and value, not response bodies. JSONPath is the precise way to select URL values. |
| Captured structured Content | Fresh accessible Content records reconstructed as JSON, with original source record/parent IDs and confidence where available. |
| Available JSON documents | Embedded application/json and JSON-LD already readable in the current DOM. Timing APIs expose URLs, **not response bodies**; Nous does not intercept or fetch API responses. Paste/import a response you already have. |
| Embedded metadata | A JSON reconstruction of declarations such as Open Graph, canonical links, title and embedded JSON. Declarations are unverified page claims. |
| Existing capture collections | Compact record summaries from the current origin's native Content history, including imported manually visited pages. Each matched record retains its own source and original capture time. |
| Manually pasted text / Imported local file | Local UTF-8 text, HTML or JSON. No script is executed, HTML is parsed inertly, and files are never uploaded. Source labels distinguish local input from page data. |

**Inspect source** shows a bounded preview. **Refresh source** takes a new snapshot; Run reuses that snapshot until refreshed or changed. Live evaluation debounces rule edits by 350 ms; it does not install another page observer, poll, crawl or fetch resources. Use the existing Content live discovery/Rescan before reading structured content if the site has changed. Source snapshots pass through shared sensitive-value redaction; offsets refer to that captured snapshot, not an unavailable original response.

## Rules and results

Choose Regex, CSS selectors, JSONPath or XPath. Built-in rules are editable templates: **Save rule** creates a personal copy; edit its name/category and save to rename or categorize it. **New**, **Duplicate** and **Delete** manage personal rules. Extension installs save them privately across websites in the same browser profile and synchronize open inspectors. Bookmarklets retain labeled site-local storage; Export configuration transfers them to another origin or installation. See [global library](GLOBAL_LIBRARY.md). Rule configurations contain patterns/pipelines, not captured source data.

- **Regex:** JavaScript pattern/flags; leave Group empty for the full match, or enter a numbered/named group. Results include full-match context, available capture groups and UTF-16 character offsets. Exact selected-group offsets use the optional native indices feature; browsers without it label offsets as full-match scope. Syntax/unsupported flags are errors. Zero-length matches advance safely through Unicode. Group previews are bounded; source offsets or the rule Group selector recover a complete selected value within the value bound.
- **CSS:** query the inert captured HTML, select text, inner/outer HTML, a configurable attribute, resolved link/image source, data attributes or parsed JSON. Relative links/images resolve against the captured document's base. Attribute output intentionally returns the declared attribute; choose Resolved link for an absolute URL.
- **JSONPath:** maintained, vendored JSONPath-Plus path selection: child/index traversal, wildcards, recursive descent, unions and slices; results include types and original normalized paths. Example: `$.response.items[*].url`. Script/filter/type/parent expressions are disabled. Use fieldFilter/jsonField pipeline stages for simple structured projections; no JavaScript expressions are evaluated.
- **XPath:** browser-native document/attribute/scalar queries against the inert HTML. A browser without XPath reports it as unavailable; other methods remain available.

The [example library](../../examples/workbench/rules-and-pipelines.json) contains all built-in heuristics as editable personal rules plus three pipelines. Presets cover URLs, GitHub web/API and repository URLs, domains, email, IPv4, UUID, ISO timestamps, numbers, Markdown links, JSON-LD, Open Graph, canonical URLs, images, scanner videos/fonts, HLS, headings, scripts, stylesheets and data attributes. A heuristic match is not a guarantee of validity, ownership or playback.

Search, sort and Unique filter the displayed results. **Select all** selects matching rows; **Deselect all** clears selection. Copy/Save/Export operate on selected results in the inspected stage. Unique suppresses repeated values in that selection; a dedupe pipeline stage actually merges them, retaining a bounded list of origins and an omitted-origin count. Results render 60 at a time. The expanded inspector holds the full retained value even when the summary is abbreviated. Status feedback uses a red error icon/label, amber warnings, green success and neutral information in both themes. Failed extraction keeps the previous successful results, selection and expanded record available.

**Save selected** creates a native Content capture; **Inspect saved** opens it in Content. Existing capture limits, imports, combined history, provenance and redaction apply. Nous does not infer a page subject from a rule match; original resource/content attribution is retained separately. Results and snapshots stay in memory until explicitly saved. Site scripts can read bookmarklet site-local rule libraries and saved collections; the extension rule library is isolated from page scripts. Export files for transfer or archival.

## Pipelines

Expand **Pipeline**, add stages, choose operations/values and reorder with arrows. Counts show input/output at every stage; **Inspect** or the Results stage selector displays intermediate results. Pipeline stages preserve original values and provenance. Invalid decodes retain the unchanged row with a visible error, rather than silently losing it.

Supported operations: trim, lower/uppercase, URL/base64 decoding, literal/worker-isolated regex find-and-replace, prefix/suffix/domain filtering, dedupe, sorting, numbered/named group selection, safe HTTP(S) URL normalization, structured field filtering/projection, Save and Export. Domain filtering includes subdomains by default. Regex replacement supports literal text, $$, $&, numbered and named group references; the UI provides flags. Imported pipelines can also set descending sort and exact-host filtering.

Example: URLs preset → trim → urlNormalize → domain `github.com` → dedupe → sort → save → export `json`. Save and Export use the intermediate values at their positions; they run only on explicit **Run**, never during live evaluation. Pipeline libraries can be saved, duplicated, renamed in the name field, imported/exported and deleted independently of rules.

URL normalization preserves the original value and uses native URL parsing without dropping query parameters or fragments. It does not strip tracking, reorder query fields, decode signatures or test reachability. URL decoding and case conversion are explicit transformations and can invalidate a signed URL; the original captured value stays inspectable. Source capture/export redaction still removes sensitive credentials.

## Export and interchange

**Export selected** supports plain text, JSON, CSV, TSV, Markdown and static escaped HTML. Attribution is enabled by default. Uncheck it for value-oriented exports; JSON keeps value types, duplicates, truncation/error flags and overall completeness. JSON with attribution uses `nous-extraction-results`, version 1, with entries compatible with Content records. Text/Markdown/CSV/TSV with attribution reuse Content's exporter. HTML contains no active captured markup or scripts. CSV/TSV protect spreadsheet formula prefixes.

Sensitive parameters and session-shaped identifiers are redacted in values, context, groups and provenance through the existing sanitizer. Ordinary URL encoding, query strings and fragments are preserved. Workbench Copy is sanitized; the existing scanner's exact resource URL Copy behavior is unchanged. A redacted URL may no longer be usable as a signed request.

Reusable configurations use `nous-extraction-config`, version 1; see [schema](../../workbench/config.schema.json). Import validates file size, IDs, fields, methods, sources and stages before changing the library. Unknown versions and conflicting IDs are explicit errors; existing rules are not silently overwritten. Unique `user.*` IDs are required. Identical reimports are idempotent. No evaluation or executable-code fields are accepted.

## Bounds and compatibility

Snapshots: 512 Ki characters, 24 documents, 5,000 DOM nodes, up to eight accessible frames; HTML copies retain at most 128 attributes per element/6,000 characters per attribute within the shared source budget. Runs: 1,000 results, 20,000 characters per value, a 512 Ki weighted result-character budget, up to 32 regex capture groups and 12 stages. JSON: 50,000 nodes/48 levels in workers. Libraries: 100 rules/50 pipelines, 512 KiB configuration/local-file checks. Warnings label incomplete/truncated output. Each stage's retained results are bounded; expanding an inspector is lazy. The UI does not persist unsaved results.

Regex runs only in a terminable local Blob Worker, with a 2.5-second deadline and explicit Cancel. Worker URLs are revoked and workers terminated on completion, failure, cancellation and close; changing tabs or backgrounding cancels active work. CSP or missing Worker support disables custom regex/regex replace. Bounded CSS, XPath, basic JSONPath and literal pipelines remain available; degraded JSON is limited to 64 Ki characters/5,000 nodes. Complex JSONPath needs a worker. The synchronous browser HTML parser/selector/XPath calls cannot be preempted; the source/node caps and yielded processing reduce their scope but do not guarantee a frame-time ceiling for pathological queries.

Chromium was exercised in mobile/touch emulation and restrictive CSP fixtures. The user subsequently [validated build 72e9000 on native Safari, iPhone 17 Pro Max / iOS 27.0](../safari/PHYSICAL_VALIDATION.md), including the listed extraction, JSON/text export, persistence, video and font checks. CSV/TSV/Markdown/HTML exports were not independently verified on-device. Later status styling, other page/CSP policies, file import, short-landscape/background behavior and Orion remain separate validation work. No access restriction, closed root or cross-origin frame is bypassed. Captured text is not a forensic original or proof of ownership.

[Architecture](ARCHITECTURE.md) · [executed checks, package costs and remaining device work](REPORT.md).
