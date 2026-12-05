# Workbench fixtures

page.html supplies public rendered/custom-element text, a selectable range, hidden/private/editable regions, relative signed URLs, JSON-LD, embedded response-shaped JSON, canonical/Open Graph metadata, script/stylesheet declarations, an unused declared font and deferred video. The browser suite adds an open root and serves local assets, including a same-origin Peek inspection. Nothing claims these are original API response bytes.

acceptance.txt is the exact requested sample: URLs 3, GitHub web/API 2, domains 3 and numeric 200. malicious.html contains active-looking markup that must remain inert in DOM queries, inspection and static HTML exports.

The safety suite additionally creates controlled HTTPS/CSP pages, large/Unicode/zero-width regex inputs, malformed JSON/selectors, oversized DOM/JSON, long capture groups and multiple-origin historical records. It uses real Chromium Blob Workers and worker-src blocking, not fake regex timeout mocks. It does not contact third-party servers or bypass policy. Existing Content/Wikipedia/Reddit/media fixtures remain in their original directories and suites.
