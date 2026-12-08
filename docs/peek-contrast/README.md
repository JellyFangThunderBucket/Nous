# Peek text-preview contrast

Dark mode set `.plainpreview` text to a light foreground while `.previewcanvas` stayed white. The rendered same-origin read-only fallback reproduced a 1.22:1 contrast ratio on baseline `b374fe3`, matching the reported faint text.

The fix gives Peek's canvas the Dark background (`#202b24`) and the matching Dracula surface (`#21222c`). Light remains white. Text/content, layout, fetch/filter/copy behavior, and actual iframe/media styling are unchanged. Dark text-preview contrast is now 12.01:1; Dracula is 14.81:1 and Light is 8.08:1 in the fixture. The test also covers blank space below short previews and live Device Light/Dark switching while the preview remains open.

[Before](dark-before.png) · [After](dark-after.png).

All four source/bookmarklet/preview/Chrome-engine entries pass five contrast/theme states each. Actual X-Frame-Options fallback, removal of executable content/subresources, unchanged iframe backgrounds, existing Sources/Peek working/blocked/error/oversize/stale checks, Chrome-engine integration, core/entrypoints and package checks pass. [Executed results](TEST_RESULTS.txt), [current SHA-256 values](CHECKSUMS.json). Chromium mobile emulation at 320/390px; physical Safari recheck remains necessary. No browser access controls were bypassed.

Bookmarklet, preview and Chrome package are regenerated. ZIP is 149,917 bytes (4 bytes over the merged baseline). This branch changes only the two background rules plus build/test/documentation artifacts. No merge or release was performed.
