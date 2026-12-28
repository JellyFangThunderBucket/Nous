# Nous for Chrome

Extract **Nous-Chrome.zip**, open **chrome://extensions**, enable Chrome's **Developer mode**, choose **Load unpacked** and select the extracted directory; pin Nous and click it on the page to inspect.
Nous 2.6.5 starts in Standard; its own upper-right **Developer mode** switch reveals live Elements editing, Sources, custom rules, pipelines and diagnostics over the same engine, captures, exports and themes, with access limited to the clicked tab and [mode/storage notes](https://github.com/JellyFangThunderBucket/Nous/blob/main/docs/interface/MODES.md) in the repository.

Custom rules and pipelines use private extension-owned storage across websites, tabs and windows. The inspector runs in an isolated world, with Extract in a protected extension-origin frame; `storage` is added alongside `activeTab` and `scripting`. A bundled background service worker serializes rule updates. See [library storage and migration](../docs/workbench/GLOBAL_LIBRARY.md).
