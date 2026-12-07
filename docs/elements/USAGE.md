# Elements

Launch Nous and tap **Elements**. Expand/collapse the arrows beside document nodes, or tap **Pick element** and select something on the page. Selection expands its ancestors and exposes breadcrumbs. Tap an ancestor to move upward.

**Expand subtree** progressively opens a selected branch; **Continue expansion** resumes the next batch. **Show more children** pages wide branches. **Collapse** resets expansion. Use **CSS selector** search (for example `article p` or `#player`) or **Text / markup** search, then **Next** to cycle matches. CSS searches include accessible loaded scopes. Invalid selectors retain the previous selection and display an error.

The selected-node drawer shows sanitized attributes and a diagnostic locator. Expand **Computed layout and styles** for live dimensions and common computed properties. **Highlight** toggles the page outline. **Copy redacted HTML** copies a bounded reconstruction with private/editable fields, inline script/style bodies, sensitive values and active/session URL sources omitted/redacted. **Copy locator** copies the diagnostic path; shadow/frame paths are not a single standard CSS selector.

Live updates run only while the view is active and enabled. Minimize, hide and Close suspend scanning/highlights and disconnect observers; Close removes all mode controls and picker listeners. **Refresh** reads the current DOM again. **Live page** explicitly switches to the host document when an inspected source is inaccessible or a saved tree is displayed. In Settings, the Elements visibility switch is saved with existing per-site preferences.

For a saved capture: **Content → choose a capture → Capture integrity → View elements**. The tree reads preserved structure locally. Its status identifies saved source; live styles and picking are unavailable. Neither opening the saved tree nor expanding nodes revisits the website.

The tree is a read-only local adaptation of Eruda's Elements interaction model. Sources, Content, Extract, Video, Styles/fonts, Peek, Reveal, history, captures and exports remain available. Node selection does not automatically scroll the host page or load assets. Picking intercepts the selection click; browser/page listeners may already have observed earlier gesture phases.

Limits: 1,200 displayed rows, 100 initial children with paging, 400 expansion operations per batch, 5,000 expanded branches, 10,000 enumerated/searched nodes per scope, 200 search results, 80 displayed levels, 500 nodes / approximately 64,000 characters per markup copy and bounded attribute/text previews. Limits and partial markup are labelled. Closed shadow roots and inaccessible frames remain inaccessible. Public element structure can be inspected while hidden/private/executable/editable text is omitted. Only rendered/declared information already available to Nous is used; no new network operations or browser permissions are introduced.

Install the updated bookmarklet from `Nous_Bookmarklet.txt` (the complete line beginning `javascript:`), or extract/reload the Chrome ZIP using the existing installation workflow. Physical iPhone Safari and Orion require validation of this new build; Chromium emulation does not establish device compatibility.
