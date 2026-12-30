# Independent platform releases

Safari, browser packages and Android share the Nous engine but have separate build and publication gates. A verified IPA can publish while Android fails. Browser packages require the full browser regression/lint job; APKs require compilation, native verification, the actual emulator smoke test and optional owner-signing checks. Shared release-safety tests gate all publishers. No app permissions or extraction behavior change.

## Confirmed failure

- Tag run [52830317949](https://github.com/JellyFangThunderBucket/Nous/actions/runs/52830317949), commit `a383a25011327cf2f3d95eceadbf159e735aff00`: Safari and browser jobs passed; Android failed; the old aggregate dependency skipped publishing everything.
- Passing retry of main run [52545157460](https://github.com/JellyFangThunderBucket/Nous/actions/runs/52545157460): the same WebView 124.0.6367.219 completed native toolbar injection, Developer mode, worker extraction of three URLs, Content persistence and relaunch. A passing retry alone did not explain the failure.
- The tag diagnostic log shows a display/cutout configuration update at **20:10:23**, followed by `MainActivity ... is relaunching` at **20:10:23.742**, old WebView destruction at **20:10:23.999**, and a replacement window finishing its relaunch at **20:10:24.711**. The test timed out at **20:10:36.735** while its original Activity reported `destroyed=true; finishing=false`. The later process termination follows instrumentation finishing; it is not evidence of an earlier application crash.

This substantiates a **test lifecycle bug exposed by emulator display reconfiguration**. The harness held the Activity returned by `startActivitySync` permanently. Its fixture interceptor was attached to that Activity's WebView, so it also vanished on recreation. The old WebView cannot complete the pending JavaScript evaluation. The precise Android configuration bit triggering the historical relaunch is not established by the retained log; no assumption about a specific orientation, density or keyboard setting is required for the fix.

There was also an application cleanup warning: `WebView.destroy() called while WebView is still attached to window`. The app now detaches its WebView before destroying it. This corrects teardown order; it is not presented as the cause of the Activity relaunch.

## Android smoke gate

The SDK-only instrumentation now tracks Activity creation/resume/destruction and uses the live instance. Evaluations and visual callbacks detect a changed Activity immediately instead of waiting on a destroyed WebView. Failure output includes phase, generation, bounded lifecycle history and the current live WebView state; diagnostics do not call a destroyed WebView.

A loopback-only HTTP fixture server survives Activity recreation and ordinary WebView state restoration. It uses the existing Internet permission and exists only in the test APK; there is no external fixture service or application networking change. Inspector/Developer setup may rebind after an observed lifecycle invalidation. Run, Capture, exports and assertions are not blindly replayed.

The test deliberately recreates the Activity after Nous opens, at the reported pre-Developer boundary. It verifies the original is destroyed without finishing, rejects stale evaluation and resumes through the replacement. It also recreates after a Content capture and checks persisted data. The real toolbar, native port, bundled worker, three URL results, Developer tools, capture persistence and close/relaunch remain required. Both `NOUS_ANDROID_LIFECYCLE_PASS` and `NOUS_ANDROID_SMOKE_PASS` must appear before the normal Android artifact can upload. Existing evaluation, readiness and outer instrumentation timeouts have not been increased. Diagnostic artifacts may contain failed-build APKs; they are never used as release inputs.

## Release gates and integrity

`.github/workflows/ios-safari.yml` calls the browser and Android reusable jobs independently. Publishers depend only on their own build, shared release-safety checks and any explicitly requested source-run eligibility check. `!cancelled()` allows a successful platform's publisher to run even when an unrelated platform fails or is skipped. The **Platform readiness** Actions summary distinguishes validation from publication. Only attached release packages are ready.

Each publication requires:

1. A push/manual build from this repository's Nous workflow, not a fork or PR.
2. An exact version-tag/build commit match and membership in main history.
3. That platform's completed successful job; another platform's success or the overall run result cannot substitute.
4. One unexpired normal platform artifact uploaded within that successful job's time window, with the intended run/commit. Old artifacts from another attempt and Android diagnostics cannot qualify.
5. Matching compiled version, tagged source hash, package contents, reports, CRCs and SHA-256 sidecars. iOS additionally validates the actual native app/extension identifiers, arm64 device executables, permissions and unsigned bundle structure.

All existing target files are downloaded and compared **before any upload**. Matching files are reused; different files are refused on both drafts and public releases. A missing checksum can be added only after the existing package matches. No clobber or tag mutation is used. Concurrent platforms can safely create the same release and attach disjoint assets; same-file races are accepted only when bytes match. Promotion preserves notes and uses GitHub's semantic-version latest selection rather than forcing an older rerun to latest. Each attached file, including checksum sidecars, is downloaded again through the API and its direct public URL and compared with the verified build bytes.

Signed debug APKs can differ across complete rebuilds because of runner-generated keys. Such a mismatch is refused, not overwritten. Reuse the original successful artifact when rerunning publication. Artifact expiry and genuine macOS-runner capacity failures still require a new eligible build or runner availability; they are not bypassed.

## Reuse and read-only verification

After this workflow is available on main, choose **Actions → iOS Safari unsigned IPA → Run workflow**:

- Leave `release_run_id` empty for a normal build.
- To reuse a completed main or matching-tag run, enter its run ID. Eligibility is evaluated separately for each platform, even if the overall run failed.
- Select **verify_only** to download eligible artifacts and verify matching existing public downloads without creating, editing or uploading a release. The audit also prints bounded historical Android lifecycle evidence when an unexpired diagnostics artifact exists.
- Clear **verify_only** only when publication is intended. Only eligible platforms can publish; failed platforms remain excluded.

Old tag workflows retain their old definitions. Use an updated main workflow for an audit/reuse operation, rather than moving or retagging v2.6.6. New code releases require a new version and tag pointing to the exact main commit.

## Verification evidence

The read-only audit [52834654557](https://github.com/JellyFangThunderBucket/Nous/actions/runs/52834654557), implementation checkpoint `08624d1`, used the failing tag run `52830317949`. It marked Safari/browser artifacts eligible and Android ineligible, validated both eligible artifacts, downloaded the actual public `Nous.ipa` and `Nous.ipa.sha256`, compared both with the compiled artifact and emitted `READ_ONLY_RELEASE_AUDIT_PASS`. All publishing jobs were skipped. It also recovered the complete diagnostic artifact on the GitHub runner; the local workspace's restricted network cannot download the artifact blob directly.

Published v2.6.6 remains at commit `a383a25011327cf2f3d95eceadbf159e735aff00`. Its IPA is **414,373 bytes**, SHA-256 **`a32d521a72826031728e8c9d86c70be26537207988d4f34bae17f7c11e71950a`**. No tag, release file or signing requirement is changed by this PR. Final regression/emulator results are recorded in the PR and accompanying verification report.

## Remaining device checks

The real Android emulator gate is not physical-device certification. File providers, owner signing/update compatibility, keyboard/insets, clipboard, media/fullscreen and accessibility need an Android device. Physical Safari registration, signing, native keyboard and download/share behavior remain device checks; this PR leaves the verified Safari engine and unsigned IPA unchanged. Both iOS native bundles still require compatible signing and provisioning. No owner keys are requested or added.
