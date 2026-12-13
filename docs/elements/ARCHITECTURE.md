# Elements implementation and attribution

The supplied repository `https://github.com/liriliri/eruda.git` was inspected at commit `0c55928fec802fb2102934c4b5928686178b467b`. The relevant files were `src/Elements/Elements.js`, `Detail.js`, `util.js`, the package manifest and LICENSE. Eruda's tree uses Luna DOM Viewer; its control layer handles selection, breadcrumbs, highlighting, copy and detailed information.

Nous adapts the MIT-licensed node-label/composed-parent breadcrumb approach into its own compact model/controller. The MIT copyright/permission text is retained in `elements/ERUDA_LICENSE.txt`, embedded in the standalone runtime, and included in Chrome's third-party notices. Source references:

- [Elements control layer](https://github.com/liriliri/eruda/blob/0c55928fec802fb2102934c4b5928686178b467b/src/Elements/Elements.js)
- [Node label formatting](https://github.com/liriliri/eruda/blob/0c55928fec802fb2102934c4b5928686178b467b/src/Elements/util.js)
- [Detail pane](https://github.com/liriliri/eruda/blob/0c55928fec802fb2102934c4b5928686178b467b/src/Elements/Detail.js)
- [MIT license](https://github.com/liriliri/eruda/blob/0c55928fec802fb2102934c4b5928686178b467b/LICENSE)

No Eruda console, Luna runtime, Chobitsu, framework, runtime loader or dependency was added. Nous retains its own DOM inspector and adds a bounded Live Workspace journal in 2.6. It does not import Eruda's editing code, JavaScript execution or global event-proxy hooks; no script evaluator is introduced.

`elements/model.js` supplies live and preserved-capture adapters, identities, composed parents, safe labels, lazy child enumeration, bounded search, sanitized copying and explicit inaccessible-root notices. It reuses Content privacy/redaction and diagnostic locators. The capture adapter reads `nous-capture-fidelity` v1 without constructing or inserting captured HTML. Internal notice/paging objects are registered in a WeakSet so DOM named properties and untrusted preserved fields cannot impersonate controls.

`elements/ui.js` renders tree rows only when needed, pages wide branches, preserves expansion/selection across observed mutations, and manages finding, picking, breadcrumbs, computed styles and copying. Inspection/Back changes update the document adapter and clear old search/expansion state; saved trees retain their explicit source. The existing Reveal geometry helper provides highlights, including accessible frame transforms. The single existing Shadow host contains styles, rows, highlights and the picker pill. Host-page styles do not enter the panel; Nous nodes are excluded from the model.

Document/open-root observers and load listeners are bounded to accessible loaded scopes, coalesced at 200 ms, and disconnected when inactive/minimized/closed. Highlight updates coalesce into animation frames on scroll/resize. Text searches and subtree expansion yield in batches; no idle polling or continuous animation loop is installed. Search limits produce a warning even with zero matches. Expansion uses a generation guard so Collapse, selection and view changes invalidate pending work; the expansion control reserves its width so label changes cannot move adjacent tap targets. Snapshot views release node/row/search references when hidden. Native node mappings use WeakMaps; explicit row/expansion caps bound retained UI state.

`elements/panel.html` and `panel.css` use existing Nous controls and theme variables. Native view lifecycle integration closes competing panels, preserves resource filters/scroll position, restores existing workflows, and registers an optional Settings visibility control. Source/Content/Video/scanner behavior is reused. `build.cjs` bundles the modules, license and panel/style blocks through the existing source/bookmarklet/preview/Chrome build paths.

Known limits and the practical workflow are documented in [USAGE.md](USAGE.md). This is an expandable inspection tool, not a full browser developer-tools backend. Closed roots, cross-origin frames, protected/private pages, exact original response bytes and opaque browser internals are unavailable. Copied HTML is a bounded, redacted reconstruction with root markers, not a verified standalone page archive.

The 2.6 modules `pseudo.js`, `workspace.js` and `workspace-ui.js` separate CSSOM observation, local native-DOM transactions and explicit editing controls. Saved trees never become mutation targets; pseudo virtual objects are recognized by WeakSet identity and excluded from copied HTML/search/captures. [Design and safety decisions](../workspace/ARCHITECTURE.md).
