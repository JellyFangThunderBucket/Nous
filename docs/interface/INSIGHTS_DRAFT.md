# Compare, Audit and Learn — first draft

This is a review build based on Nous 2.6.3, not a published release. Existing engines, capture schemas, exports and permissions remain in place. No service, dependency, automatic crawl or credential verification is added.

**Compare captures:** open Content → Compare captures. Select an earlier and later saved capture of the same source page, then Compare. The first pass compares original saved observations, showing Before/After values, changed fields and expandable record details. It ignores capture-time changes and structured-object key ordering, matches stable record IDs or unique source locations, and keeps ambiguous observations separate. “Newly observed” and “not observed later” describe evidence; neither proves insertion or deletion. Incomplete/truncated captures are labeled. Originals are never modified. Clearing/evicting a compared capture clears the cached comparison. Copy comparison uses the existing privacy sanitizer.

**Audit source:** enable Developer mode, open Sources and tap Audit source. It inventories metadata/JSON blocks, resource-like markup/URLs, identifiers, potentially sensitive values and opaque-looking samples in the currently displayed source. Findings have exact values, source context, line/column, Copy value and Locate in source. Values are **not masked or redacted**. Audit performs no network request or credential testing and saves nothing automatically; leaving Sources clears the findings. Existing raw Sources Copy stays exact. Existing captures/exports retain their privacy protections; auditing an already sanitized preserved capture cannot recover omitted values.

**Learn:** tap **?** in the main header. It is independent of Standard/Developer mode. Tap markup in Sources, an Elements row, a resource or a content record, or enter a tag/attribute/concept and tap Explain. Short built-in explanations describe standard meanings and uncertainties. Unknown site code remains explicitly unknown. Close or tap ? again to turn it off. This draft keeps Learn state only for the open inspection.

The existing Expand control gives these panels more room on a phone. No major tab is added. Existing themes, Notes, Inspection Lock, Peek, live editing, rules and collections remain available.

## Bounds and limitations

- Audit is a source-text heuristic, not a full HTML/JavaScript parser or an exhaustive secret scanner. Markup can occur in examples, comments or embedded strings. A format match is not a verified credential or proof of confidentiality.
- Audit processes up to 524,288 UTF-16 source characters and 200 findings. Long encoded-looking values and bounded matches are labeled samples; full displayed source remains available. Cancellation and source changes discard stale work.
- Comparison examines up to 6,000 records per capture and displays up to 200 differences. It compares exact source-page URLs ignoring only fragments; query strings remain meaningful. It compares original records, not interpretation revisions or arbitrary files. Auxiliary observation/attribution fields are retained in record details but are not all diffed in this draft.
- Learn has a small static explanation library. It does not execute scripts, call an AI service or infer arbitrary site-specific behavior.
- The tools operate on browser-exposed information already available to Nous. They do not read live password inputs, cookies or unrelated browser storage. Source audit intentionally exposes exact source values locally; copying them is an explicit user action.
- Physical Safari/Orion validation remains necessary. Automated results below use Chromium mobile/touch emulation.

## Try the draft

Use this branch’s regenerated [bookmarklet](../../Nous_Bookmarklet.txt), [HTML preview](../../Nous_Preview.html) or [Chrome ZIP](../../chrome-extension/Nous-Chrome.zip). Replace the saved bookmark URL with the complete raw `javascript:` line, or reload the unpacked extension. Native Safari uses the existing unsigned build/signing workflow; both bundles still require signing. No release tag is created for this draft.

Screenshots use synthetic data and fake credential-shaped strings:

| Audit and Learn | Capture comparison |
| --- | --- |
| ![Source audit with an exact synthetic value](insights-draft/audit-light.png) | ![Comparison of saved paragraph observations](insights-draft/compare-light.png) |

[Learn in Dark](insights-draft/learn-dark.png).

Build with `node build.cjs`, then `python3 chrome-extension/package.py`. New tests: `node tests/insights.cjs` and `node tests/insights-browser.cjs`. Browser entry modes use the existing `NOUS_ENTRY=bookmarklet|preview|chrome|ios` convention. Verification results are recorded in [TEST_RESULTS.json](insights-draft/TEST_RESULTS.json).

Verified: 10 core scenarios, 40 browser checks across five entry modes, seven relevant existing browser suites, core fixtures, Safari launcher and package checks. The [native build](https://github.com/JellyFangThunderBucket/Nous/actions/runs/50636479337) succeeded; [unsigned iOS artifact](https://github.com/JellyFangThunderBucket/Nous/actions/runs/50636479337/artifacts/17370431875) requires signing both bundles. Its embedded source hash matches this draft. The Chrome ZIP grows from 173,314 to 182,435 bytes (+9,121 bytes). No physical device result is claimed.
