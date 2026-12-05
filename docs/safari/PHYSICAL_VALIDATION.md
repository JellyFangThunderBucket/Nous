# Nous 2.3 — Physical Safari validation

Reported by the user on 2026-12-05: **iPhone 17 Pro Max · iOS 27.0 · native Safari · bookmarklet build 72e9000**. This records the user's completed physical-device checks; the assistant did not independently rerun the session or inspect the retrieved font file. No functional failures were reported during these checks.

| Completed check | User result |
| --- | --- |
| Corrected bookmarklet installation and launch | PASS |
| Mobile interface navigation | PASS |
| URL, GitHub, domain and numeric extraction presets | PASS |
| Result inspection, selection and clipboard copying | PASS |
| Live evaluation and invalid regex handling without freezing | PASS |
| CSS and XPath extraction | PASS |
| JSONPath extraction with original paths | PASS |
| URL normalization, deduplication and sorting | PASS |
| Pipeline intermediate counts: 3 → 3 → 2 → 2 | PASS |
| Saving extraction results into Content | PASS |
| JSON exports with and without attribution | PASS |
| Plain text export | PASS |
| Custom rule persistence after reload | PASS |
| Saved capture persistence after reload, confirmed on repeat testing | PASS |
| Video discovery, URL copying and native playback inside Peek | PASS |
| Font discovery and retrieval; downloaded TrueType font independently verified by the user as Source Sans Pro Bold | PASS |

The user observed this native Safari error and confirmed that it was handled without freezing:

    Regex syntax/flags: Invalid regular expression: missing terminating ] for character class

The reported design issue was that this error used the same green status styling as successful operations. The subsequent semantic-status update provides red errors with an icon, amber warnings, green successes and neutral information, with visible labels and icons and contrasting light/dark palettes. Previous successful results remain available after a failed extraction. That updated appearance is covered by separate automated checks; it is not part of this physical-device pass.

**CSV, TSV, Markdown and HTML exports were not independently verified in this Safari session.** Passing JSON/text exports does not establish those formats on-device. The report also does not establish every page/CSP policy, every iOS/Safari version, all media/font types, Orion behavior, extension installation, or the latest status styling on hardware.

The downloaded TrueType file was independently verified by the user as **Source Sans Pro Bold**. This is evidence for that specific discovery/retrieval test, not a claim about every font file or font rendering.

[Structured record](PHYSICAL_VALIDATION.json) · [status styling, regression checks and current builds](STATUS_STYLING.md) · [bookmarklet transport correction](../bookmarklet/URL_ENCODING.md).
