# Safari bookmarklet launch: URL encoding

A saved Safari bookmark was reported to show a brief loading bar and no Nous panel; the same copied script worked in Orion. Investigation confirmed a URL packaging defect independently of the device: the distributed JavaScript contained unescaped percent signs, including modulo expressions such as count%80 and i%65. A browser activating a javascript: URL percent-decodes its source; those pairs can become invalid characters or different tokens before the inspector initializes.

The raw full payload fails with a syntax error under actual Chromium javascript: URL activation. Encoding percent signs as %25 and fragment delimiters as %23 makes the complete source survive URL normalization and exactly one decode, and the inspector opens. Earlier regression modes executed the body directly, so they did not exercise that navigation step. The new suite covers the actual URL channel and preserves both the minimal modulo reproduction and the historical full-payload failure.

## Install the corrected Safari copy

1. Open the current Nous_Bookmarklet.txt in Raw view and copy the entire single line beginning with javascript:.
2. Edit the existing Nous bookmark in Safari and replace its entire URL with that line. Keep the %25/%23 escapes intact; do not decode the file or substitute Nous_Source.js.
3. Visit an ordinary HTTP(S) webpage and tap the saved bookmark. If it still fails, test whether a separate short javascript:alert('Nous test') bookmark runs on that same page, and report the Safari/iOS version and page URL or domain.

This remains a standalone local bookmarklet. No loader, network dependency, server, permission, app-engine change or access-control workaround is added. The existing working Orion bookmark is not automatically changed. The user subsequently confirmed corrected installation/launch and the listed workflows on native Safari, iPhone 17 Pro Max / iOS 27.0, using this build; see the [physical validation record](../safari/PHYSICAL_VALIDATION.md). That scoped report does not establish other devices/pages, Orion handling, untested export formats or later builds.

## Executed verification

All nine targeted runs passed: core build/preview parity, synthetic bookmarklet entrypoints, Trace, actual URL launch, Content UI, capture diagnostics, Workbench, media resolution and Reveal. The real-URL suite has 11 checks covering URL round-trip, historical failures, installable/preview payload activation, zero discovery requests, exact signed video/font Copy, worker regex, CSS and repeated toggle/relaunch. Existing bookmarklet loaders now decode the transport exactly once when exercising the engine directly.

Two consecutive builds have identical hashes; ZIP provenance/integrity checks pass. The bookmarklet file changes from 370,072 to 371,258 bytes (+1,186, about 0.32%). The preview changes by the same 1,186 bytes. Nous_Source.js, the Chrome engine/source metadata and the 122,253-byte Chrome ZIP are byte-identical to the merged 2.3 workbench version; their performance and feature evidence remains applicable. No benchmark was rerun for unchanged engine code.

[Actual output](TEST_RESULTS.txt) · [artifact hashes and run manifest](URL_ENCODING_CHECKS.json) · [existing workbench report](../workbench/REPORT.md).
