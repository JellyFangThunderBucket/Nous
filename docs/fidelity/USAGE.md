# Capture, preserve and interpret

Launch Nous, open **Content**, and tap **Capture page**. This saves original structured observations and an accessible, privacy-filtered source snapshot. Capture does not download assets or initiate playback. Live content observations remain separate from saved captures.

Choose a saved page in the existing capture selector. Expand **Capture integrity** to inspect source coverage, resource origins, confirmed references versus inferred candidates, unavailable/unsupported information, interpreter errors and acquired-file counts. **Interpret saved capture** applies the current local interpreters without revisiting the page. **Original observations** and timestamped interpretations stay separately selectable. Previous successful captures and original source are retained.

**View preserved source** opens sanitized DOM data in Sources, explicitly labelled as a preserved capture rather than original response HTML. Existing Video, Styles/font search and Peek continue to use current discoveries; captured resource metadata is also present in original/interpreted Content records. Preview/Open remain explicit actions. Manifest/player/segment/candidate labels do not verify downloadability.

Use **Export…** for JSON, Markdown, HTML, plain text, CSV or TSV. **ZIP capture package** exports the selected saved page or combined saved captures with original source, interpretation history, inventory, readable exports and integrity/checksum data. ZIP contains full selected sanitized captures; category filters apply to ordinary exports and are disabled for ZIP. To move captures between websites/installations, extract and import `captures.json` using the existing Import collection control.

Storage is local to the inspected origin and readable by that website's scripts. Export a collection/package before leaving if browser storage is unavailable. Existing capture/page/record/byte limits still govern retention; derived results are evicted before source when the byte limit is reduced. The report explains truncation and missing data. No automatic crawling, account inspection or asset download is performed.

Build: `node build.cjs`, then `python3 chrome-extension/package.py`. For Safari, use the complete `javascript:` line in `Nous_Bookmarklet.txt` as the saved bookmark URL. For Chrome, extract the ZIP and Load unpacked at `chrome://extensions`. The new engine requires physical Safari/Orion validation; previous device findings apply to their recorded older build only.
