# Nous for Firefox

Firefox desktop 140+ and Firefox for Android 142+ use the same Nous engine as Chromium and Safari, with a Firefox-specific MV3 manifest and Promise-based launcher. Only activeTab and scripting are requested; Nous runs when its toolbar/menu action is selected.

**Normal installations require Mozilla signing.** `Nous-Firefox-unsigned.xpi` is a development artifact, not an installable signed-store release. Desktop development: open `about:debugging#/runtime/this-firefox`, choose Load Temporary Add-on and select this directory's manifest.json; temporary installs disappear on restart. Android development requires Mozilla's supported remote add-on debugging setup; ordinary Android release builds should use an AMO-signed add-on. Do not disable browser security to install an unsigned release.

CI can sign version-tag builds on AMO's unlisted channel when AMO_JWT_ISSUER and AMO_JWT_SECRET repository secrets are configured. The owner must establish the AMO account/add-on permissions and complete any Mozilla review. No credentials are included, and signing/review success is not assumed. Signed output is named Nous-Firefox.xpi; unsigned output remains clearly labeled.

Build: `node build.cjs`, then `python3 firefox-extension/package.py`. Existing Nous workflows and file-based collection transfers remain unchanged. Custom rules/pipelines use private extension-owned storage shared across websites; Content, Notes and preferences remain site-local. See [storage and migration](../docs/workbench/GLOBAL_LIBRARY.md). Firefox-protected pages, add-on-store pages, CSP, cross-origin frames and media restrictions still apply. Desktop engine testing and Firefox Android device validation are separate; see the distribution compatibility report.
