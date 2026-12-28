# Reproduce the checks

For 2.6.4's persistent library, run `node tests/global-library.cjs`, `node tests/private-workbench-browser.cjs` and `node tests/global-library-extension.cjs` after building. The last command requires an unpacked-extension-capable Chromium browser. CI sets `NOUS_LIBRARY_BUNDLED_BROWSER=1 NOUS_REQUIRE_EXTENSION_TEST=1` to require a real run rather than a policy skip. See [current results, full regression inventory and native artifacts](GLOBAL_LIBRARY_REPORT.md). The original 2.3 verification and benchmark instructions below remain historical context.

The repository still has no package-install/build dependency. Node runs the fixture scripts; browser scripts use an existing Playwright/Chromium installation (the same test tooling used by the prior suites). Set CHROMIUM_PATH if the binary is not /usr/bin/chromium. This is test tooling, not shipped application code.

From the repository root:

    node build.cjs
    python3 chrome-extension/package.py
    python3 chrome-extension/package.py --check
    node tests/workbench.cjs
    node tests/workbench-safety-browser.cjs
    NOUS_ENTRY=source node tests/workbench-browser.cjs
    NOUS_ENTRY=bookmarklet node tests/workbench-browser.cjs
    NOUS_ENTRY=preview node tests/workbench-browser.cjs
    NOUS_ENTRY=chrome node tests/workbench-browser.cjs

The current log records every existing and new regression command, status and actual output: [TEST_RESULTS.txt](TEST_RESULTS.txt). Four historical code-comparison scripts require baselines absent from this workspace and report SKIP; content-preservation was run against cf000ad. The administrator-disabled unpacked-extension test also reports SKIP. Do not work around that policy.

For the same performance procedure, provide the known working pre-feature source:

    NOUS_BASELINE=/path/to/cf000ad/Nous_Source.js node tests/workbench-benchmark.cjs

The benchmark compares unopened launch and measures fresh visible-source capture plus Worker URL extraction, normalization, deduplication and sorting. It alternates launch sources, warms both engines, throttles CPU 4x and declares a 390 CSS-pixel mobile viewport. Numeric results are observations on this Chromium host, not physical iPhone performance guarantees or heap measurements.

The acceptance sample and importable rule/pipeline library are under examples/workbench. Import the JSON through Extract → Rule editor → Import/export rule library → Import configuration; all records use distinct user.example.* IDs. Applying the save/export example performs those actions only on explicit Run. Unsupported versions, unknown fields/operations, malformed property types and conflicting IDs must leave the current library unchanged.

Physical-device checklist: update/install the complete bookmark URL; open Extract at portrait and short landscape; select page/frame text; try regex on allowed and CSP-restricted sites; cancel a slow pattern; inspect CSS/JSONPath/XPath; import/export a local file; save/inspect a native capture; copy/share downloads; background/resume; toggle and close/reopen; check Orion's actual extension host and Safari's page policies. No physical Safari, Orion, macOS/Windows extension-toolbar grant or iOS memory pass is claimed here.
