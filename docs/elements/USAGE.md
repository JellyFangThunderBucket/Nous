# Elements

Launch Nous, enable **Developer mode**, and tap **Elements**. Expand/collapse the arrows beside document nodes, or tap **Pick element** and select something on the page. Selection expands its ancestors and exposes breadcrumbs. Tap an ancestor to move upward.

The compact toolbar provides **Pick**, **Refresh**, **Find**, **Copy redacted HTML**, **Highlight**, **Live workspace**, **Inspect**, and **Options (⋮)**. Icons have accessible labels and tooltips; Nous keeps its existing light/dark colors.

Open **Options** for **Expand subtree** / **Continue expansion**, **Collapse**, **Text nodes**, **Live updates**, **Pseudo-elements**, **Live page**, and **Show inspection status**. Wide branches still offer **Show more children**. Neutral statistics stay out of the way by default; errors and warnings appear automatically.

Tap **Find** to reveal CSS/text search, then use **Find** or **Next**. CSS searches include accessible loaded scopes. Invalid selectors retain the previous selection and display an error. Attributes wrap within HTML-style rows; breadcrumb labels are short while their titles retain the full diagnostic labels.

Tap **Inspect** for sanitized attributes and a diagnostic locator, then expand **Computed layout and styles** for live dimensions and common computed properties. Selecting a row no longer automatically opens this drawer. The toolbar's **Copy redacted HTML** copies the same bounded reconstruction with private/editable fields, inline script/style bodies, sensitive values and active/session URL sources omitted/redacted. **Copy locator** lives in the drawer; shadow/frame paths are not a single standard CSS selector.

Live updates run only while the view is active and enabled. Minimize, hide and Close suspend scanning/highlights and disconnect observers; Close removes all mode controls and picker listeners. **Refresh** reads the current DOM again. **Options → Live page** explicitly switches to the host document when an inspected source is inaccessible or a saved tree is displayed. In Settings, the Elements visibility switch is saved with existing per-site preferences.

For a saved capture: **Content → choose a capture → Capture integrity → View elements**. The tree reads preserved structure locally. Its status identifies saved source; live styles and picking are unavailable. Neither opening the saved tree nor expanding nodes revisits the website.

The tree adapts Eruda's compact Elements interaction model. **Live workspace** adds explicit, bounded editing of live HTML/text/attributes/inline CSS, duplication/removal, Undo/Redo/Reset and JSON modification history; saved trees remain read-only. Generated pseudo-elements appear as labeled virtual nodes, with CSSOM content and computed properties in Inspect. See [Live Workspace](../workspace/USAGE.md) for editing safety, provenance and browser limits. Sources, Content, Extract, Video, Styles/fonts, Peek, Reveal, history, captures and exports remain available. Node selection does not automatically scroll the host page or load assets. Picking intercepts the selection click; browser/page listeners may already have observed earlier gesture phases.

Limits: 1,200 displayed rows, 100 initial children with paging, 400 expansion operations per batch, 5,000 expanded branches, 10,000 enumerated/searched nodes per scope, 200 search results, 80 displayed levels, 500 nodes / approximately 64,000 characters per markup copy and bounded attribute/text previews. Limits and partial markup are labelled. Closed shadow roots and inaccessible frames remain inaccessible. Public element structure can be inspected while hidden/private/executable/editable text is omitted. Inspection reads exposed information without acquiring assets or adding permissions. Explicit live edits can cause the browser to load declared assets or run existing page callbacks; those effects are outside DOM undo.

Install the reviewed Nous 2.6 build (development branch: `codex/live-workspace`):

1. In Safari, open `Nous_Bookmarklet.txt` in GitHub and choose **Raw** (sign in if the private repository requires it). Copy the entire line beginning `javascript:`.
2. Create a bookmark of a regular webpage, then edit that bookmark: name it Nous and replace its URL with the complete copied line. For an existing Nous bookmark, replace its saved URL. Confirm the URL begins `javascript:`.
3. Visit the page to inspect, tap the saved **Nous** bookmark, enable **Developer mode**, then **Elements**. Expand an arrow or use **Pick element**. Run the bookmark again or use Close to dismiss Nous.
4. For Chrome, download `chrome-extension/Nous-Chrome.zip`, extract it, visit `chrome://extensions`, enable Developer mode, choose Load unpacked and select the extracted directory containing `manifest.json`. To update an existing unpacked installation, replace that directory and click Reload. Pin Nous and click it on an ordinary webpage.

Physical iPhone Safari and Orion require validation of this new build; Chromium emulation does not establish device compatibility. [Current compact layout, tests, screenshots and checksums](COMPACT.md).
