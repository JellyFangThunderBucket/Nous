# Subtractive package cleanup

Compared with main `7b26048009aa2f06e29358af2c21b18839b1dcb3` on November 29,
2026. This removes the companion integration without adding a replacement or
changing the existing design. The toolbar action, visibility setting, handler,
file-share/download fallback and transfer-only payload fields are gone. The
companion application, its installation/skill documentation and dedicated tests
are deleted. Historical changelog entries are preserved byte for byte.

The Content engine, Reddit adapter, Content UI, panel markup/styles, build
scripts, manifest/permissions and brand assets match the baseline byte for byte.
Native captures, collections, import, export, history and privacy protections use
their existing implementation. Versions remain Nous 2.1 / Chrome 2.1.0.

## Helper audit

The file-sharing capability checks, temporary File construction, share callbacks,
timestamped transfer filename and fallback closure were exclusive to the removed
handler and are deleted. The shared resource payload helper loses its transfer
argument and optional transfer field. Its sanitizer, private-source/canonical
checks and native filtered JSON export remain. The download helper remains
because native JSON export uses it. The thread icon and toolbar CSS remain
because the inspector/Peek footers and native controls use them.

No references remain in current source, generated payloads, ZIP entries, current
documentation or test/build/package workflows. The changelog is the deliberate
historical exception. No stored Content data or user collection files are deleted.
The existing preference sanitizer ignores stale visibility keys and drops them
on the next preference save while preserving the remaining preferences.

## Size reduction

Exact on-disk UTF-8/file sizes from the archived baseline and regenerated build;
these are package measurements, not heap or performance estimates.

| Artifact | Before | After | Removed |
| --- | ---: | ---: | ---: |
| Readable source | 222,427 | 221,112 | 1,315 bytes (0.59%) |
| Installable bookmarklet | 211,530 | 210,269 | 1,261 bytes (0.60%) |
| HTML preview, both embedded payloads | 446,981 | 444,353 | 2,628 bytes (0.59%) |
| Chrome engine | 223,078 | 221,763 | 1,315 bytes (0.59%) |
| Chrome ZIP | 74,393 | 74,027 | 366 bytes (0.49%) |

Five deleted companion/documentation/test files account for another **25,994
bytes**, including the **12,288-byte Python application**. Generated source
copies in the table overlap; their reductions should not be treated as separate
runtime memory savings. [Machine-readable sizes](sizes.json) include the same
comparison and the optional level-9 gzip comparison.

## Executed checks

All 29 remaining non-benchmark regression scripts were invoked, with additional
packaged entry-point modes: **33 passing invocations, 5 explicit skips, no
failures**. The [full transcript](../accuracy/test-results.txt) records commands,
baseline selection, output and skip reasons. Existing benchmark data is kept as
historical refinement evidence; performance benchmarks were not rerun for this
subtractive change.

- 22 extraction fixture cases; 37 data-integrity/export/persistence contracts;
  16 live/lifecycle scenarios; 26 existing Content engine scenarios.
- 54 Content UI checks for each of source, bookmarklet, HTML preview and Chrome:
  native captures, collection management, save/import/combined history, all five
  export formats, search, filters, provenance, rescan and cleanup.
- 12 native resource export checks at mobile/desktop sizes: exact signed row
  Copy, sanitized bulk Copy/JSON, ordinary encoded font URLs and private-page/
  canonical redaction. Former share-specific cases are removed.
- Core scanner, discovery, Video/font URLs, settings/touch, inspection/Back
  history, refinement, Trace, Sources, 47 Personalize browser scenarios, Reveal
  in source/bookmarklet/preview modes, Chrome launcher/generated engine checks.
- Resource URL/order/category/copy-value/cap preservation against the immediate
  pre-removal source. Static comparisons confirm unchanged Content modules,
  build scripts, permissions, brand assets and historical changelog entries.
- The bookmarklet and preview match the readable source, and the Chrome engine
  and source hash agree. Two ZIP builds produce the same checksum;
  `python3 chrome-extension/package.py --check` passes. Residual-reference
  checks include the text entries of every retained ZIP archive.

The five skips are the real unpacked Chrome installation check, blocked by
administrator policy, and four historical frozen-version comparisons requiring
their specific 1.3/1.4/1.5 baselines. They are not counted as passes. Current
regressions and the immediate-baseline resource comparison pass. Physical iPhone
Safari installation, touch and clipboard/download behavior still need a device
check; no new physical-device or pixel-parity claim is made.

## Files and installation

The source removal is confined to the toolbar/setting, visibility paths and
resource export integration. Mixed Personalize/resource-export tests lose the
removed feature's expectations while retaining native export/privacy coverage.
Current docs/test results are cleaned up; the root README stays two short
sentences. Existing build/package workflows contain no companion-specific step
and need no code change.

The existing workflow regenerated [bookmarklet](../../Nous_Bookmarklet.txt),
[HTML preview](../../Nous_Preview.html), [Chrome engine](../../chrome-extension/nous.js),
source metadata and [Chrome ZIP/checksum](../../chrome-extension/Nous-Chrome.zip).
Use the unchanged [installation and native Content guide](../content/USAGE.md).
Replace the Safari bookmark URL, or replace the unpacked Chrome files and Reload
the extension. No additional setup or migration is required.
