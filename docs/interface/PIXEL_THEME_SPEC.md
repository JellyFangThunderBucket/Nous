# Nous Pixel theme specification — 2.6.6

Pixel is an optional presentation of the existing Nous interface. It keeps the same panels, information density, actions, engines, themes and saved data. It uses Thalamark's locally bundled Pixelify Sans and small dusk scene, with the raised inputs and compact command layout illustrated by the supplied MZML examples. No component framework is required.

## Palette and roles

| Role | Color | Application |
| --- | --- | --- |
| Warm cream | `#fff8f0` | Main reading surfaces, inputs and contrast text on filled green actions |
| Dark plum | `#392f5a` | Main text, frame edges and structural details |
| Forest | `#285c45` | Run, Save rule, Save pipeline, Capture page, Quick actions |
| Green accent | `#2f6b4f` | Selection, focus outlines, checked controls and switches |
| Green ink | `#234f3b` | Icons, links and outlined control labels |
| Sage | `#dce8d8` | Navigation and Extract toolbar/stage surfaces |
| Pale green | `#edf3e8` | Secondary surfaces and alternate result rows |
| Soft selection | `#deebd8` | Selected tabs, nodes and active controls |
| Lavender | `#e9e1ef` | Brand chrome and technical editor/pipeline headings |
| Butter | `#f8edc6` | Refresh/Rescan, settings/command group labels, configuration import/export heading |
| Muted rose | `#f4e0dc` | Result export controls |
| Muted text | `#566252` | Secondary labels and provenance |
| Separators | `#8a907e` / `#d3dcca` | Primary/secondary dividers |
| Control edge | `#6b7b63` | Control borders |
| Hard shadow | `#b1b49d` | Small raised pixel edges |

Color follows function; do not alternate arbitrary saturated colors. Cream and plum anchor the interface. Green is prominent in navigation, selection and actions. Lavender supports the identity without occupying every surface. Butter and rose are limited accents, not status indicators.

Semantic status styles remain explicit: success `#205b3b` on `#e3f0e1`; warning `#784300` on `#fff0cf`; error `#942c40` on `#fbe7eb`; information `#392f5a` on `#f0eaf2`. Preserve status icons and labels; never communicate state through color alone.

## Typography, shape and motion

- Use locally bundled Pixelify Sans for branding, short labels, buttons and headings. Keep ordinary text readable and technical editors/values in the existing monospace typography. Do not render long content entirely in a novelty font.
- Square controls, thin plum edges, small hard offset shadows, stepped outer frames and dotted separators. Keep the current compact layout and comfortable touch areas. Mobile Focus Editor text remains at least 16px. Do not shrink tap targets to imitate desktop density.
- Keep native selects and keyboard behavior. Their closed controls can be themed; OS menus retain native presentation.
- The dusk scene is static, 40–48px high, used only in existing small Settings/Quick actions areas. No giant scene header, gradients, blur, glass, heavy shadow or decorative dashboard.
- Busy pixels appear only while actual work is running, honor reduced motion and pause when hidden. No idle animation, polling or continuous JavaScript animation loop.

## Scope, Extract and safety

`themes/pixel.css` owns centrally scoped `.dock[data-theme=pixel]` styling. Other themes and the inspected website retain their styling. Apply the full treatment to resources, Content, Extract, Elements, Sources, Peek, Notes, Settings, Quick actions and Focus Editor.

Extract in extension builds is a separate protected extension document, not part of the page's Shadow DOM. It must receive the same authoritative theme, mode, density and text settings through authenticated extension context messages. A same-document fragment revision is a refresh hint only: the child reads current state using its original authenticated identity. It does not accept theme values, rule text or a new identity from that fragment. Focus/visibility events also recover missed notifications; requests are coalesced and cancelled on teardown. Do not relax sender checks or expose the rule library to the page.

Keep the original frame and editable nodes mounted when appearance changes. Preserve unsaved drafts, selection, cursor, results, scroll, history and mode-specific capabilities. Do not rebuild Extract, change storage schemas or invent another keyboard workaround. Keep the universal Focus Editor, native inputs, Done/Cancel and independent panel scrolling.

Version the local private-document URL and fingerprint its bundled CSS/JavaScript. Bundle assets locally, maintain licensing and use readable fallbacks if font APIs or CSP prevent loading. No remote fonts, code execution, tracking, backend, new permission or runtime dependency.

## Validation and handoff

Check Standard and Developer modes at narrow mobile widths; private Extract styling and mode updates; unsaved drafts; native controls; contrast and semantic statuses; Content/results; Elements/Sources; Notes/Focus Editor; compact Peek; other themes; reduced motion; cleanup and generated package consistency. Real iPhone keyboard, Safari extension state delivery, native menus and signing need device verification beyond desktop WebKit or emulation.

This spec describes the implemented theme, not a proposal for additional features. [Current implementation and verification](PIXEL_REFINEMENT.md). [Paste-ready prompt](PIXEL_HANDOFF_PROMPT.md). [Original Pixel implementation/history](PIXEL.md).
