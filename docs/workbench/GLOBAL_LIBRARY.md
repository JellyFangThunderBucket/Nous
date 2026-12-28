# Persistent rule library

Safari, Firefox and Chromium extensions now store custom extraction rules and pipelines in `storage.local` owned by the extension. The library loads whenever Nous launches and is shared between websites, tabs and windows in the same browser profile. It survives page reloads and browser restarts. Other browser profiles, other browsers and other devices are separate installations; this is local storage, not cloud sync.

Use Extract in Developer mode as before: New / Save rule / Duplicate / Delete, editable name and category, and the existing pipeline controls. Built-ins are immutable definitions; Save creates a custom copy. JSON configuration import/export remains `nous-extraction-config` version 1. All supported properties are retained, including descriptions, named/numbered group selection, flags, output/attribute settings and stage options.

The small Extract status line distinguishes **Global · extension library**, **Site-local · this website only**, and **Session only · not saved**. Successful saves say “saved globally” only after the privileged storage write completes. Another open inspector updates its library immediately. An editor with an unsaved draft keeps that draft. Concurrent replacement/deletion of an item edited elsewhere is rejected with an explanation; reload the saved item before intentionally replacing it.

## Migration

When an extension encounters `__nous_extraction_config_v1` on a website, Nous validates that configuration and merges it into the private library. Identical definitions are deduplicated. Conflicting legacy IDs receive deterministic custom IDs, preserving the existing global definition and the distinct legacy definition. The site copy is removed only after a successful acknowledgement and only if it has not changed during migration. Failed/blocked migration keeps the site copy and reports why. A legacy copy that cannot be removed remains readable by that site; the status explains this.

Private migration receipts prevent unchanged legacy configurations from reappearing after a user deletes a migrated rule. Receipts are bounded to 512 distinct configurations; after that, automatic migration stops with a visible message and explicit JSON import remains available. The existing limits remain 100 custom rules, 50 pipelines and a 512 KiB configuration. Imports never silently overwrite conflicting IDs. Invalid and unsupported versions are rejected atomically.

The extension storage envelope is `nous-rule-library`, version 1, under `nous.rule-library.v1`, separate from the interchange format. It contains a validated configuration, a monotonic revision and migration digests. Corrupt storage is retained for recovery, not overwritten with an empty configuration. Built-ins and the extraction engine remain usable. Clearing the extension's data or uninstalling it can remove the library; keep configuration exports for backup.

## Isolation

The page inspector runs in the extension's **isolated script world**. Extract reuses its existing layout inside a protected **extension-origin frame**, so page scripts cannot read the editor DOM or record its keyboard events. Rules are held only in extension-owned storage and extension JavaScript closures; no page globals, HTML attributes, injected script text, DOM events or `window.postMessage` carry the library. The background repository accepts only same-extension runtime messages. Browser `storage.onChanged` synchronizes isolated clients without polling or keeping a background worker awake. Writes are serialized in the privileged background context, with conflict checks against each editor's loaded item.

Only bounded, sanitized source snapshots cross the private extension-runtime channel; custom patterns are executed inside the protected document using a bundled static worker. A cancelled capture also cancels its source request. Websites that block embedded extension frames show an explicit Open private Extract action, preserving the extension-origin boundary in a browser tab instead of exposing rules to the site.

A separate bounded MAIN-world collector preserves read-only discovery of page-defined player configurations. It receives no library data or rule patterns. It reads existing descriptor values, does not invoke extracted scripts, initiate playback, fetch assets, or bypass same-origin restrictions. Browser-internal pages and protected websites keep their normal restrictions.

This protects the library and its editor from ordinary inspected-site scripts, not from a user-authorized browser debugger or another privileged debugging extension. A site can still remove or visually obscure an injected inspector. Explicit Copy/Export intentionally discloses what the user chooses to copy or save. Saving selected extraction results into existing Content collections also deliberately retains their rule/provenance metadata in that site-local capture. Existing Content captures, Notes and preferences retain their previous site-local storage model; this change applies to custom extraction rules and pipelines.

## Bookmarklet and native Android browser

A standalone bookmarklet has no trusted extension origin or isolated extension APIs. It cannot provide a private cross-domain library without an external service or additional installation. It retains the clearly labeled site-local library and existing JSON import/export. Site scripts can read that fallback; export/import configurations to reuse them across sites. If page storage is blocked, the library is session-only and the status says so. The universal bookmarklet and HTML preview have the same boundary.

The standalone Android WebView browser is not a WebExtension and retains this existing fallback. It does not receive a copy of the private browser-extension library. Android Firefox uses the Firefox extension and global storage. No new native bridge exposes a library to arbitrary WebView page scripts.

## Compatibility and testing

Only `storage` is added to existing `activeTab`/`scripting` permissions; no host permission, automatic content script or remote service is added. Chromium uses a service worker, Firefox a non-persistent extension background script, and Safari its non-persistent background-script API. Safari versions that reject the explicit world option use the API's default isolated context; there is no MAIN-world fallback for private data.

Automated coverage and known device limitations are recorded in the [delivery report](GLOBAL_LIBRARY_REPORT.md). Real browser-private-world tests require a test browser that permits unpacked extensions. A managed browser that blocks them is reported as a skip; CI requires the real acceptance test to run. No administrator policy is overridden.
