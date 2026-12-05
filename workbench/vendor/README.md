JSONPath-Plus 11.3.0, pinned to 576a21dfe4785d5177e46ed63fd6bc41a90ac2b4 (MIT), supplies maintained property/index/wildcard/descent/union/slice selection and normalized result paths. Nous does not implement a JavaScript expression evaluator.

The local adapter removes the SafeScript import and all evaluator implementations, forces evaluation off, rejects filter/script/type/parent expressions, validates balanced paths, clears parser caches per query, replaces Unicode-set regex flags with compatible Unicode flags, and uses an own-property helper. The ordinary Nous build reads the checked-in bundle; no package install, remote script or additional compiler is required.

To update deliberately, inspect the pinned upstream and run the following from the repository root, then run all workbench tests and regenerate distributions:

    python3 workbench/vendor/update-jsonpath.py --upstream /path/to/JSONPath --rjsmin /path/to/rjsmin

The script refuses a different revision until reviewed. rjsmin is only a development vendoring tool; it is not shipped. Full licensing is in the repository's THIRD_PARTY_NOTICES.txt and the Chrome package.
