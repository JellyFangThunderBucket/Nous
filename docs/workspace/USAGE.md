# Live Workspace — Nous 2.6

Enable **Developer mode → Elements**, select a live element (tree, Find or Pick), then tap the pencil **Live workspace** control. Standard mode retains its existing discovery, Content, presets and exports.

1. Choose **Text**, **Child HTML**, **Attribute** or **Inline CSS**. Use **Load selection** to read its current public value. Attribute mode accepts a name and an optional **Remove attribute** checkbox.
2. Edit the value, then tap **Apply**. Typing never changes the page. Child HTML replaces the selected element's children, not the element itself. Inline CSS edits its `style` declaration; the browser's parser, cascade and CSP apply normally.
3. **Duplicate** inserts a safe markup copy immediately after the selected node; **Remove** removes it. Copies retain markup attributes, including IDs, but do not clone runtime listeners, Shadow DOM or application state.
4. **Undo** / **Redo** restore the session's changes. **Reset edits** attempts to undo every active edit in reverse order; conflicts remain explicit. Expand **Modification history** for before/after values and outcomes; **Export changes** downloads the full bounded JSON journal.

**Closing Nous leaves explicit page edits in place and releases undo history.** Switching panels or modes retains the journal; it cannot mutate while Standard, minimized, closed or viewing a saved capture. Export before closing. Reloading the webpage normally restores the site's document. History is an audit export, not an executable patch/import format.

## Safety and restoration

Only accessible live HTML elements and public rendered text can be edited. Documents/roots, scripts/styles, forms and editable/private regions, custom elements, SVG, closed shadows and inaccessible/stale frames are not editing targets. A subtree containing restricted content must be narrowed before structural editing. Same-origin frames and open shadows use their owning document.

Pasted HTML is parsed inertly and checked before insertion: executable/embedded/form/custom tags, event handlers, sensitive attributes, active/inline URL schemes, `srcdoc`, autoplay/autofocus and unsupported namespace attributes are rejected. CSS escapes, at-rules, expression/binding code and active/inline URLs are rejected. Ordinary HTTP(S)/relative URLs can load assets **only after your explicit edit**; existing page callbacks/framework reactions may occur. Undo cannot reverse network effects, page scripts, external state or framework state.

Text/HTML undo retains original node objects, preserving their native identity/listeners when feasible. Restoration verifies exact expected values, child identities/content or sibling insertion gaps. If the site changes those values, Nous reports a conflict and leaves the newer state intact. Partial browser failures are recorded as uncertain modifications. A stale editor binding requires **Load selection**; an unsaved draft is preserved when selection changes.

Limits: 32,768 characters per editor value, 500 nodes per editable subtree, 100 journaled changes, 5,000 retained node units, approximately 1 MiB of UTF-16 before/after strings, 500 recent journal events. The pane displays the latest 30 history entries; export includes every retained change and an omitted-event count. At a limit, finish/export the session rather than silently losing undo information.

## Pseudo-elements

**Options (⋮) → Pseudo-elements** displays `::before`, `::after` and list `::marker` nodes when CSSOM supplies generated-content/list evidence. They are labeled **virtual**, parented to their host element and never inserted into the page DOM. Only expanded/selected hosts are queried; automatic discovery is bounded per render, with a partial-inspection warning.

Select a host, open **Inspect**, choose a pseudo name and tap **Inspect pseudo** for an explicit query. The fixed supported set is `::before`, `::after`, `::marker`, `::first-letter`, `::first-line`, `::backdrop`; browser feature detection and API errors determine availability. The latter three can have computed styles without an actual painted fragment. The report states that distinction.

The virtual node exposes the browser's `content` value and bounded computed CSS properties. Counters and `attr()` can remain unresolved; exact painted text, pseudo geometry and fragment existence are not generally exposed. Highlight marks the **host**, explicitly labeled. Copy exports a CSSOM JSON report; ordinary copied HTML/search/captures never fabricate pseudo DOM. Virtual nodes and saved-source trees cannot be edited. Use Refresh after CSSOM-only changes that do not produce DOM mutations.

## Original observations and modified pages

Existing captures are immutable. Captures made after a local edit carry additive `localModifications` metadata and per-record `sourceState: "locally-modified-live-dom"`. The source snapshot, derived interpretations, collection import/export and readable/structured exports retain this distinction. Workbench matches against the modified document inherit it; unrelated manual/file sources do not.

A small per-document WeakMap marker in page memory records only the workspace identifier, revision/count and history availability. It holds no captured content, node references or undo callbacks. It allows a later Nous launch to label remaining local edits after the previous journal was released. It is local provenance, not a tamper-proof audit or proof that every page change originated in Nous. Prior-session changes cannot be undone by a new session's Reset. No capture schema migration or permission change is required.

## Install or update

- **Safari bookmarklet:** copy the entire raw `Nous_Bookmarklet.txt` line, beginning `javascript:`. Edit a saved Safari bookmark and replace its URL with that complete line. Visit an ordinary webpage and tap the saved bookmark. Replace the existing bookmark URL to update; pasting into Safari's address bar can remove the scheme or try navigation.
- **Chrome / Orion:** extract `chrome-extension/Nous-Chrome.zip`. On desktop Chrome, open `chrome://extensions`, enable Chrome Developer mode, choose **Load unpacked**, select the extracted directory containing `manifest.json`, then pin/click Nous. Replace the extracted files and Reload to update. Orion uses its existing compatible extension/bookmarklet installation path.
- **Native iOS Safari:** use the successful 2.6 Actions run's **Nous-unsigned-iOS** artifact. Extract/checksum `Nous.ipa`, then sign **both** the app and embedded Safari extension with compatible profiles before installation. Enable Nous under Safari Extensions and tap it in Safari's page menu. [Exact signing/setup instructions](../../ios-safari/README.md).

Build with `node build.cjs`, package Chrome with `python3 chrome-extension/package.py`; the existing macOS Actions workflow builds the unsigned iOS IPA. [Verification, sizes and browser limits](REPORT.md) · [Architecture](ARCHITECTURE.md).

Physical iPhone Safari/Orion checks remain necessary for keyboard/rotation/touch, clipboard/share/export, pseudo CSSOM differences, CSP and page-framework reactions. Earlier device validation of 2.3 does not validate 2.6. No new dependencies, backend, permission, evaluator or automatic resource acquisition is introduced.
