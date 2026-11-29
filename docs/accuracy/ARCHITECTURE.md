# Nous 2.1 refinement decisions

The existing IIFE, tabs, mint/dark presentation, scanner, Peek, Sources, Reveal,
settings, Back history, Base Camp handoff and deployment paths remain. Changes
are confined to extraction, attribution, integrity, lifecycle and their integration.
No runtime dependency, service, new permission or access-control workaround is added.

## Identity, canonical evidence and semantic ownership

The generic engine remains the fallback. Reddit's adapter validates a declared
canonical against the current post identity, preferring a matching Open Graph URL
or the current document when the declaration points home or to a different post.
The rejected declaration and explanation remain inspectable. Comment URLs prefer
their rendered DOM declarations/timestamp links; a platform-ID fallback is
unverified. URLs identify observations, not independently authenticated claims.
Unfamiliar sites' declared canonicals are retained rather than broadly rewritten.

Visible author fields require supported byline/content context and readable text.
Profile-link shape alone is insufficient; navigation, avatars and controls remain
interface/reference records. Paragraph/heading/link/field ownership prevents
wrapper and inline-child copies. Distinct paragraphs are retained even with equal
text. Mirrored Reddit entities can merge corresponding observations using public
semantic identity plus field position, retaining duplicate evidence.

Source IDs use page/document scope, public entity/element identity and a cached
DOM observation identity. A sibling insertion or full Rescan does not renumber
unchanged nodes. Hash-only navigation and sorting the same identified Reddit
post preserve identity; a different page or recycled public entity changes it.
Duplicate DOM identifiers and hash collisions
are disambiguated and flagged. Anonymous replacement/reordering without a stable
public identity remains uncertain; this is not a universal entity-resolution system.

Parent declarations resolve only to captured semantic records. Missing parents
remain explicitly unresolved. Cyclic DOM declarations are broken and labeled;
cyclic imported graphs are rejected. Captures retain source IDs. Combined
historical versions use sourceId plus a parent-aware version suffix, so an
unchanged child remains associated with the correct changed parent. Identity does
not imply author ownership or cross-platform correlation.

## Bounded incremental work

Traversal uses a finite queue of DOM/metadata cursors. A slice visits at most 256
work units and targets 8 ms before yielding; native layout, a single bounded JSON
parse, graph publication or rendering can exceed the target. This is cooperative
scheduling, not a hard real-time guarantee. Primary rendered content is prioritized.
JSON-LD is queued rather than parsed in a synchronous loop before the article.

The existing bounds remain: 15,000 visited elements, 600,000 value/structured
characters, 20,000 characters or 2,000 text nodes per text read, 200 metadata
declarations per document, 200,000 input characters per JSON-LD script, 20 frames,
three frame levels, six traversal levels and 64 observed roots. Structured
metadata allows 24 nesting levels and 20,000 array items, with explicit truncation;
transport envelopes have a separate depth allowance to prevent repeated exports
from eroding valid nested data. Oversized/deep imported structured data is rejected.

The working record window reuses the existing Records setting (default 5,000,
maximum 20,000), with a 3,000 minimum when users choose a smaller collection
retention count. The original resource scanner still stops at 2,500. Raising the
setting alone was insufficient in 2.0; 2.1 adds resumable work, primary-content
priority, semantic de-duplication, lazy sibling indexing and compact retention.
Caps still produce partial results, not a promise of exhaustive collection.

Dirty scopes are coalesced; element/frame indexes invalidate affected records
without repeatedly walking every record's ancestors. Removed frames/shadow roots
lose records and observation. Relevant public identity, role, metadata, permalink
and private-marker changes are watched. DOM changes are debounced; there is no
continuous polling. RequestIdleCallback has an existing fallback.

Scan starts a pass; whenIdle waits for that requested finite work. It does
not wait for future lazy content or guarantee that a changing page became atomic.
Capture waits for its pass, and status/exports distinguish pending, partial,
unavailable and accessible-scope completion. Pass start/completion times and
per-capture timestamps remain distinct from displayed public timestamps.

Backgrounding, pausing/leaving Content and closing cancel cursors/timers and
release observers/frame/media listeners. Owned History API wrappers are restored;
a later site wrapper cannot safely be unwound. Weak identity/style/origin caches
and bounded resource caches avoid retaining an unlimited history of DOM nodes.
Close clears retained records, contexts and caches. No heap claim is made for
physical Safari.

## Attribution and exports

Primary content, navigation, accessibility helpers, controls and promoted
placements use structural context. Explicit Wikipedia/Wikimedia and Reddit
service-host relationships support medium-confidence first-party association;
other origins are dependencies with ownership uncertainty. A public /wiki/Analytics
reference is not a tracking endpoint. Timing-only resources remain recorded network
observations, not evidence of rendering or subject ownership. Attribution subject
stays null.

JSON 2.1 keeps entries and per-record provenance, removes formatting whitespace
and singleton observations already represented by primary source fields. Missing
observations means the primary observation; absent empty frame paths/zero
duplicate counts have their natural defaults. JSON-LD payloads occur once in
structured, with a short value label. Text/Markdown share numbered source
contexts. CSV/TSV retain flat provenance columns, quote only when required, and
store extra typed fields in details; uncertainty/omitted parents remain explicit.
These are serialization changes, not a deletion of meaningful observations.
An observation with additional fields is retained even when its selector/URL
match the primary fields. Combined duplicate captures retain differing record
fields in each capture observation's recordChanges and absentRecordFields,
relative to the retained row; source context and original IDs remain alongside.

Collection version 3 factors repeated source defaults, context and attribution
into tables. Import expands them to ordinary records; version 2 files/storage
remain readable. Extra provenance, observations and declared fields survive.
Invalid references, conflicting capture IDs and cycles fail atomically.
Identical imports are idempotent. Oldest captures are evicted before truncating an
oversized capture; omission and retention reasons travel with it. Default retention
is still 10 pages/5,000 records/~1.5 MB, configurable to 50/20,000/~4 MB; import files
are capped at 4 MB. Storage is origin-local and readable by that site's scripts.

All five Content exports, legacy resource JSON/bulk Copy and Base Camp files/share
use the same redaction policy, including encoded redirects, signed envelopes,
cloud credential names, auth/session keys and recognized credential strings.
Ordinary URLs retain query encoding/fragments. Redacted resources get distinct
inspection-scoped identities when removed authentication makes their URLs
indistinguishable; equality or cross-session identity cannot then be established.
CSV/TSV escape common spreadsheet formula prefixes.

Current live records are rechecked against private/hidden boundaries at export
and capture time, including frame boundaries. Saved historical observations remain
their own timestamps. Redaction/publicness remain heuristic; arbitrary opaque
secrets and unfamiliar private interfaces cannot be reliably recognized.
Individual resource URL Copy and raw Sources Copy deliberately remain exact,
potentially sensitive inspection controls. No hidden data or browser restriction
is bypassed, and no network action is used to verify attribution.
