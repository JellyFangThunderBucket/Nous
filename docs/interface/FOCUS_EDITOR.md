# Focus Editor

On phones and touch-first devices, focusing an editable Nous text control replaces the visible inspector with that control, its label, Cancel and Done. The original control expands above the keyboard. Multiline editors use the remaining space and scroll independently. Desktop browsers keep inline editing by default. **Settings → Focus Editor** overrides the automatic default using the existing per-website preferences.

Done keeps the field's current value and closes the editor. Cancel restores its opening value and selection. Native blur or detected keyboard dismissal keeps the current value. Done does not click Run, Apply, Save rule, Save pipeline or another unrelated action. Existing explicitly enabled live evaluation, search handlers and Notes auto-save continue receiving their normal input events. Native dropdowns, ranges, checkboxes, file pickers, read-only previews and inspected-site fields are not intercepted.

## Shared implementation

`interface/focus-editor.js` owns activation, completion, native-field lifetime, viewport tracking, page scroll protection and cleanup. `interface/focus-editor.css` supplies theme-aware, safe-area-aware presentation. One delegated controller covers current and dynamically created input/textarea/plain-text editing controls; panels do not register individual fields. The same code is bundled into the protected extension-origin Extract document.

The original field stays in its original DOM location. There is no proxy editor, value-copying loop, reparenting, asynchronous replacement focus or HTML parsing of typed values. The controller temporarily marks its ancestor path to escape clipping/transform contexts, hides unrelated inspector content and applies fixed viewport geometry to the actual field. It preserves the field's type, input mode, validation attributes, maxlength, event path and native editing state. The first pointer gesture establishes focus synchronously with `preventScroll`, before Safari can focus a small inline field. Input fonts are at least 16px; technical labels and existing code fields retain monospace formatting.

Visual Viewport resize/scroll events are coalesced through animation frames. Geometry uses the actual available width, height and offsets, with computed safe-area padding, rather than a keyboard-height constant. Window dimensions provide the fallback. A bounded compact layout handles particularly short visible areas. Existing drawer dimensions are not rewritten or saved during editing. Page/root overflow styles and scroll positions are restored; original panels and expanded sections stay mounted. Live Elements/content rendering is paused/deferred while necessary, and active pipeline field rendering is deferred to preserve its node.

Done/Cancel keep focus until completion so a premature blur cannot turn Cancel into a commit. Composition events defer completion until IME composition ends. Outside active IME composition, Escape cancels; Return in a single-line editor completes without triggering another panel action. Multiline Return inserts a newline. Native input events remain native; Cancel emits an input event only when it must roll a changed value back, then normal blur/change semantics apply. Composing Enter/Escape stay with the native IME and do not reach panel shortcuts. Selection is retained across WebKit focus and blur. The controller does not replace the browser's undo, selection, dictation or clipboard implementation.

Keyboard dismissal detection combines blur with significant visual-viewport shrink/recovery, accounting for scale and an orientation-change settling interval. It does not treat small browser-toolbar changes as keyboard dismissal. This is a browser-signal heuristic, not access to private keyboard APIs. Floating/split keyboards or browsers that expose neither blur nor a useful viewport change may require Done. IME, browser chrome and keyboard-dismissal behavior still require physical device verification.

## Private Extract frame

The private frame keeps its field and editor inside its existing extension origin. It sends only an editing-active boolean through the existing authenticated runtime transport. The parent expands that same iframe over the available viewport and hides its own navigation; it never receives the field's label, value, pattern, selection or keyboard events. Parent visual viewport geometry returns through the same private transport because an iframe's own Visual Viewport may describe only its frame bounds. Completion restores both interfaces. The explicit standalone private-Extract page fallback uses its own viewport directly.

This preserves the rule library's origin boundary. No page-message bridge, additional permission, new storage system, external dependency or backend is introduced. Focus Editor state is transient and excluded from captures/exports. The controller removes its listeners, observer, pending frames/timers, transient attributes and overlay on destruction. The observer watches inspector child changes only during an active edit.

## Current coverage and limitations

Automated tests use real native DOM controls with synthetic viewport/IME/orientation events and touch emulation. They verify all current text-entry panels, future dynamic controls, exact regex text, undo/maxlength, numeric validity, Cancel/blur/Done, theme styling, independent multiline scrolling, panel/Peek state, page scroll restoration, desktop defaults and the missing-Visual-Viewport fallback. Existing flow suites explicitly select the inline-editing preference, while the dedicated suite exercises the default mobile behavior. Private-document integration tests and installed-extension acceptance cover the protected frame separately.

**A physical iPhone keyboard is not available in this execution environment.** Emulated viewport recovery is not evidence that Safari's native keyboard, dictation, selection handles, accessory-bar arrows, zoom or orientation animations behave correctly on a signed device. See the [verification report](FOCUS_EDITOR_REPORT.md) for actual executed checks and artifacts; do not interpret an automated pass as device certification.

Physical iPhone Safari checklist:

1. Update the bookmarklet or install the newly built/signed extension without deleting saved data. Confirm Focus Editor is on in Settings. Try Light, Dark and Dracula.
2. Tap resource search, regex flags, capture group, rule name, pattern and pasted source. Each should show only the field, its label, Done/Cancel and the native keyboard. Check the correct keyboard type and absence of automatic zoom/page movement.
3. Paste multiline HTML/JSON and a regex containing backslashes, quotes and Unicode. Scroll inside the text, select/copy/paste, use native Undo and dictation. Confirm exact text after Done.
4. Edit Notes and a volume name; Cancel each and confirm the original values. Repeat on a pipeline name/stage value, Elements selector/live-edit field and Content numeric limit. Done must not run an extraction, apply a DOM edit or save a rule/pipeline.
5. Dismiss the keyboard using Safari's native keyboard/accessory control without Done. Confirm text is retained and the previous tabs, Peek, Notes, selection, scroll and drawer sizes return. Repeat after rotating in both directions, background/resume and repeated open/close.
6. With a saved extension rule, confirm editor typing remains private and a completed rule save still synchronizes to another website. Check an inspected website's own input retains ordinary behavior. Turn Focus Editor off and verify conventional inline editing returns.

No rich-text editor is added. Current Nous fields and Notes are plain text/code; a future rich-text component would need its own explicit transaction semantics for restoring markup, beyond the plain-text control contract.
