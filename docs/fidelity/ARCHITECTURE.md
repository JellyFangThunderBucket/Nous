# Capture Fidelity Engine

Nous keeps its scanner, Content engine, media resolver, adapters, export functions and local collection manager. Fidelity adds preserved observations and independently versioned interpretation; it does not replace the resource scanner or launch another application.

| Responsibility | Implementation |
| --- | --- |
| Discovery | Existing `scanDocument`, native DOM/CSS/timing/media classifications; copied by reference to captured original resource rows |
| Capture | `fidelity/preservation.js`: bounded, asynchronous public DOM structure, rendered text nodes, safe semantic/resource attributes, public metadata, JSON-LD and timing observations |
| Interpretation | `fidelity/interpreters.js`: article/text, conversation, links, images, media, fonts, metadata, embedded references and attribution; `fidelity/engine.js` dispatches independent compiled interpreters |
| Classification | Existing native classifications retained; derived inventory distinguishes declared references, recorded requests, inferred candidates, manifests, players, segments and unavailable/protected evidence |
| Persistence | Existing Content collection manager; original `records` and `fidelity` are separate from `interpretations` revisions |
| Presentation | Existing Content / Sources / Peek; collapsed Capture integrity details and optional original/interpreted selector |
| Export | Existing Content exporters, extended with inert HTML; `fidelity/package.js` writes bounded ZIP packages using native typed arrays, CRC-32 and optional SHA-256 |

## Preserved source

`nous-capture-fidelity` version 1 stores document identity/base/canonical/readiness, a parent-linked sanitized DOM tree, rendered text nodes, public metadata, parsed JSON-LD (including unfamiliar types), resource-record references, recorded resource timing, capture start/completion times and coverage diagnostics. Native Content records are original observations, not overwritten by replay. This deliberately is not original HTTP response HTML: it describes browser-exposed DOM over a capture interval, not an atomic freeze of a changing page.

Scripts, styles and media are references/declarations. No script body is executed or archived. Public JSON-LD is parsed as data, with authentication-shaped keys redacted. Malformed JSON-LD text is omitted with size/reason because privacy cannot be validated. Stylesheet/font discoveries reuse the existing CSSOM scanner; blocked rules are not fetched. Referenced assets, DRM data, cookies, browser storage, hidden form values and unrelated private session data are not acquired. No binary acquisition is implied by resource timing or a byte count.

Limits: 10,000 visited nodes, 12 accessible documents, 32 open roots, tree depth 64, 8,192 characters per text node, 64,000 characters per structured block, 128 metadata/structured samples per document, approximately 256,000 accounted source characters plus bounded references/diagnostics. Import validation caps preserved source at 800,000 characters. Limits, inaccessible frames, unsupported structures and omitted samples are explicit. Closed roots are unobservable, so their presence cannot be counted. Page/form/private boundaries are rechecked before committing a draft; a boundary change discards the draft.

## Replay and integrity

Nine independent built-in interpreters carry versions and evidence. They read preserved data and original observations only; replay does not call the current-page context or fetch anything. Future compiled interpreters can use unfamiliar retained structured data. Imported configurations never supply executable interpreters. Unknown source schema versions remain sanitized opaque data and yield observation-only interpretation with an explicit unsupported-schema report.

`nous-capture-interpretation` version 1 stores capture/snapshot lineage, interpreter versions, normalized records, inventory and an integrity report. IDs are deterministic with forward/reverse hashes; original semantic IDs and parent relationships are retained. Repeating an identical interpretation reuses its revision. Up to three complete revisions are retained. A new interpretation that cannot fit storage fails without replacing originals or previous results. User-configured retention may evict derived revisions before source; their versions and count are recorded in capture statistics. Existing original-record/page retention rules still apply and mark truncation explicitly.

A confirmed **reference** means a preserved declaration/request supports the reference. It never means an asset rendered, belongs to a page subject, can currently be downloaded, or was acquired. `downloadVerified` remains false, acquired files are zero, and archive completeness remains false. A video with no exposed source is labelled as possibly needing later playback; replay cannot recover a URL the capture never contained.

## Collections and exports

Existing v2/v3 collections still import. Collections carrying fidelity or interpreter revisions use v4 with the existing packed record/context tables. Older builds reject v4 instead of silently losing preserved data. HTML reuses the readable text exporter, escapes captured content and declares a restrictive CSP. CSV/TSV retain formula protection. All structured, readable and ZIP exports use existing redaction plus stricter preservation filtering.

ZIP packages use STORE entries (no compression dependency) and contain `captures.json` (importable originals/source/revision history), `normalized.json`, `inventory.json`, `integrity.json`, `content.md`, `content.html`, `content.txt` and `manifest.json`. Raw/original state is separate from normalized output. The manifest contains file sizes and SHA-256 where available; ZIP CRC-32 always protects entry integrity. Export is bounded to 8 MB and yields while checksumming. Import the extracted `captures.json`; ZIP import itself is not implemented.
