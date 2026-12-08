# Dracula

Choose **Settings → Theme → Dracula**. It saves through the existing per-site preferences and restores after reload. Light, Dark and Device retain their existing behavior. Dracula uses its own fixed palette; the Accent preference is retained for switching back to the other themes. No layout, controls, discovery, capture, export or storage behavior was changed.

The palette comes from [dracula/visual-studio-code](https://github.com/dracula/visual-studio-code), `src/dracula.yml` (blob `5cb6ff53702ff076e368cece3b88bd2154974b97`): background `#282A36`, darker surfaces `#21222C`, selection `#44475A`, foreground `#F8F8F2`, pink `#FF79C6`, purple `#BD93F9`, cyan `#8BE9FD`, green `#50FA7B` and yellow `#F1FA8C`. Secondary text and tinted semantic-status backgrounds are adapted for legibility. The complete MIT notice is embedded in the standalone build and included in Chrome's third-party notices. No VS Code extension, dependency, remote stylesheet or new permission is bundled.

The stylesheet is scoped to `.dock[data-theme=dracula]` inside Nous's existing Shadow DOM. Elements adds bounded, text-only syntax spans in Dracula mode: pink tag names, green attributes and yellow quoted values. The other themes keep their original plain-text rendering. Copying and all model/source data remain unchanged; captured strings are never inserted as executable markup.

[Settings preview](dracula-settings.png) · [Elements preview](dracula-elements.png).

Validation: 12 theme checks per source/bookmarklet/preview/Chrome-engine build (48 cases), plus the existing 36 Elements checks per build with Dracula enabled (144 cases). These cover persistence/reload/reset, the exact four theme choices, original accents/Device behavior, isolated page styling, panels, syntax/status colors, source switching, saved trees, copy/privacy, malicious attribute text and lifecycle cleanup. Existing model/license/core/Settings/preference tests, all three entrypoints, Chrome engine integration, real javascript: URL activation and deterministic package/checksum checks pass. Personalize adds 47 browser scenarios and six exact baseline screenshot matches for the original Light/Dark UI. [Executed output](DRACULA_TEST_RESULTS.txt).

The runtime outside the new theme stylesheet, added enum/option and Elements color-only span rendering compares byte-identical with `aa2ef19`; model/engine files and Elements layout files are unchanged. These checks use Chromium mobile emulation at 320/390px and do not establish physical Safari/Orion coverage of the new build. No broader unrelated regression rerun or device-speed claim is made.

| Distribution | Before bytes | After bytes |
| --- | ---: | ---: |
| Nous_Source.js | 476928 | 484835 |
| Nous_Bookmarklet.txt | 460381 | 468250 |
| Nous_Preview.html | 954188 | 970049 |
| chrome-extension/nous.js | 477579 | 485486 |
| chrome-extension/Nous-Chrome.zip | 147994 | 149913 |

Chrome ZIP growth is 1,919 bytes (1.30%) over the compact Elements build. Bookmarklet, both preview payloads and Chrome package were regenerated. [Current SHA-256 values](DRACULA_CHECKSUMS.json). Archive CRCs, source identity, complete license and unchanged activeTab/scripting permissions are verified.

Update your saved bookmark URL with the complete Raw line from this branch's `Nous_Bookmarklet.txt`, or extract/reload the updated Chrome ZIP. Then choose Dracula in Settings. This branch is based on the pending Elements PR; no primary-branch merge or release is performed.
