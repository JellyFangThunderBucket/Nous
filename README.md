<p align="center">
  <img src="./nous.PNG" width="200" alt="Nous">
</p>

<p align="center">
  <a href="https://github.com/JellyFangThunderBucket/Nous/releases/latest/download/Nous.ipa">
    <img src="https://img.shields.io/badge/Safari-IPA-84E1CF?logo=safari&logoColor=white">
  </a>
  <a href="https://github.com/JellyFangThunderBucket/Nous/raw/refs/heads/main/chrome-extension/Nous-Chrome.zip">
    <img src="https://img.shields.io/badge/Chromium-ZIP-84E1CF?logo=googlechrome&logoColor=white">
  </a>
  <a href="https://github.com/JellyFangThunderBucket/Nous/raw/refs/heads/main/firefox-extension/Nous-Firefox-unsigned.xpi">
    <img src="https://img.shields.io/badge/Firefox-XPI_unsigned-84E1CF?logo=firefoxbrowser&logoColor=white">
  </a>
  <br>
  <a href="https://github.com/JellyFangThunderBucket/Nous/raw/refs/heads/main/downloads/Nous-Android-debug.apk">
    <img src="https://img.shields.io/badge/Android-Debug_APK-84E1CF?logo=android&logoColor=white" alt="Download Android debug APK">
  </a>
  <br>
  <a href="https://github.com/JellyFangThunderBucket/Nous/raw/refs/heads/main/Nous_Universal_Bookmarklet.txt">
    <img src="https://img.shields.io/badge/Universal-TXT-84E1CF?logo=javascript&logoColor=white">
  </a>
  <a href="https://github.com/JellyFangThunderBucket/Nous/raw/refs/heads/main/Nous_Preview.html">
    <img src="https://img.shields.io/badge/Preview-HTML-84E1CF?logo=html5&logoColor=white">
  </a>
  <a href="https://github.com/JellyFangThunderBucket/Nous/archive/refs/heads/main.zip">
    <img src="https://img.shields.io/badge/Source-ZIP-84E1CF?logo=github&logoColor=white">
  </a>
</p>

<p align="center">
  <img src="./IMG_1850.png" width="15%" />
  <img src="./IMG_1867.png" width="15%" />
  <img src="./IMG_1868.png" width="15%" />
  <img src="./IMG_1920.png" width="15%" />
  <img src="./IMG_1921.png" width="15%" />
</p>

# Nous

Nous is a local-first webpage inspector for Safari, Chromium, Orion and Firefox, with a standalone Android WebView build. It runs on the current page to discover resource URLs, extract rendered content and metadata, and save structured records with source information.

Resource discovery covers links, images, video and audio references, font files, stylesheets and scripts. Results can be searched, copied, opened or inspected in Peek. Media playback depends on the formats and capabilities available in the browser.

- **Standard mode** provides resource discovery, search, Content capture, predefined extraction rules, copying and exporting.
- **Developer mode** adds Elements, Sources, live HTML and CSS editing, custom Regex, CSS selector, JSONPath and XPath extraction, pipelines and diagnostics.

On mobile, [Focus Editor](docs/interface/FOCUS_EDITOR.md) expands a Nous text field above the keyboard with Done and Cancel. It can be disabled in Settings; desktop editing stays inline by default.

[Pixel](docs/interface/PIXEL.md) is an optional theme in Settings, with locally bundled typography/art and raised controls. Settings → Quick actions opens a searchable list of existing Nous actions; ⌘K or Ctrl+K opens it while the main inspector has keyboard focus.

Pixel 2.6.6 adds sage and forest greens, butter utilities and muted rose exports, including the protected Extract view. [Theme specification](docs/interface/PIXEL_THEME_SPEC.md) · [current verification and Safari review build](docs/interface/PIXEL_REFINEMENT.md).

Content exports support JSON, plain text, Markdown, CSV and TSV. Extract also supports HTML. Captures, Notes and preferences are stored locally per website; extension rules and pipelines use private browser-wide storage; collection files can be exported and imported between sites. Browser permissions and page access restrictions apply.

Available as a [bookmarklet](Nous_Bookmarklet.txt), [HTML preview](Nous_Preview.html), [Chrome extension](chrome-extension/README.md) [iOS Safari extension](ios-safari/README.md), [Firefox extension](firefox-extension/README.md), [Android app](android/README.md) and [universal bookmarklet](platforms/README.md). The [Android debug APK](android/README.md) ([SHA-256](downloads/Nous-Android-debug.apk.sha256)) uses a temporary signing key. Export collections before uninstalling to update. The iOS IPA requires signing both the app and its embedded extension before installation. 
[Latest release](https://github.com/JellyFangThunderBucket/Nous/releases/latest).

Documentation: [usage and installation](docs/content/USAGE.md), [interface modes](docs/interface/MODES.md), [extraction rules and pipelines](docs/workbench/USAGE.md), [Live Workspace](docs/workspace/USAGE.md), [Notes, Lock and frame controls](docs/interface/REFINEMENTS.md), [Peek and interface refinements](docs/interface/PEEK_POLISH.md).

Build with `node build.cjs`; package Chrome with `python3 chrome-extension/package.py`. Native iOS build and signing instructions are in [ios-safari/README.md](ios-safari/README.md).

Additional distribution installation, signing and compatibility boundaries: [platform guide](platforms/README.md).

Custom extraction rules and pipelines are shared privately across websites in extension installs. Bookmarklets retain site-local storage and configuration import/export. See [rule library storage](docs/workbench/GLOBAL_LIBRARY.md).
