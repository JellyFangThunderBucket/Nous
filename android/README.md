# Nous for Android

A small, single-tab native WebView browser with a **Nous** toolbar button. It loads the same locally bundled engine as the browser extensions; no server, runtime library or new inspector interface. Android 10+ and an up-to-date Android System WebView are required. Its cookies, captures and preferences are separate from Chrome, Firefox and other browsers. Existing per-site storage boundaries apply.

## Install

Download an APK from the **Nous-Android** Actions artifact (unzip the artifact first), or from a version-tagged release:

- `Nous-Android-debug.apk`: installable development build, with a separate `.debug` application ID and WebView debugging enabled. Its CI-generated signing key is temporary. A later build may require uninstalling the old debug app, which deletes its stored data; export collections first.
- `Nous-Android-unsigned.apk`: release build, **not installable until signed** with your own Android keystore. Release WebView debugging is disabled.
- `Nous-Android.apk`: supplied only when the repository owner configures stable signing. The same key must be retained for future updates.

Verify the accompanying SHA-256 checksum. Allow installation from the app you used to download the APK when Android asks. Open Nous, enter an HTTP/HTTPS address, tap **Go**, then **Nous**. Back/Forward/Reload are native controls. Open links from the inspector use the system browser to keep the current inspection intact.

To sign a release locally, use Android SDK Build Tools (keep your keystore private):

```sh
zipalign -P 16 -f 4 Nous-Android-unsigned.apk Nous-Android-aligned.apk
apksigner sign --ks owner.keystore --out Nous-Android.apk Nous-Android-aligned.apk
apksigner verify --verbose Nous-Android.apk
```

## Build

JDK 17, Gradle 8.11.1 and Android SDK 35 are build tools only. No Gradle wrapper binary or application dependencies are added.

```sh
node build.cjs
# With the Android SDK installed and ANDROID_HOME set:
gradle -p android :app:assembleRelease :app:assembleDebug :app:assembleDebugAndroidTest
python3 android/package.py --input android/app/build/outputs/apk/release/app-release-unsigned.apk --name Nous-Android-unsigned.apk
```

GitHub Actions builds these automatically, validates package identity/permissions/engine bytes, and runs SDK-only instrumentation in an Android 35 emulator. Optional owner signing uses all four secrets: `ANDROID_SIGNING_KEYSTORE_B64`, `ANDROID_KEY_ALIAS`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_PASSWORD`. The decoded keystore exists only in runner temporary storage and is never an artifact. Loss of the key prevents updates under that application ID.

## Boundaries

Only the Internet permission is requested. File import uses Android's document picker. Local Blob/data exports use a user-selected document destination and a main-frame, exact-origin WebMessagePort; no `addJavascriptInterface`. Android native messages use an opaque source origin, so the adapter correlates each handshake with a per-launch nonce; the native target remains the exact current main-frame origin. Transfers have one 64 KiB chunk in flight and a **16 MiB** total limit. Larger local video downloads display an explanation; use Open/Copy URL instead. Cancelling or navigating during a save can leave a partial file at the selected destination.

HTTP/HTTPS downloads use a confirmation and Android DownloadManager. Nous does not forward Cookie, Authorization or Referer headers. Login-dependent files can therefore fail even if playback works. Signed URL strings are preserved. Downloads and externally opened pages follow Android/browser policies.

SSL failures, mixed content, third-party cookies, camera/microphone, geolocation, non-web navigation and automatic popups are restricted. First-party login remains available in WebView, but some sites disallow embedded browsers. No DRM, access-control or permission bypass is provided. The origin-scoped save channel is not a private security boundary against the inspected page: native operations require a save dialog or download confirmation.

Physical-device clipboard, file-provider behavior, keyboard/insets, media playback/fullscreen, accessibility, and authenticated downloads still require device checks. The emulator smoke test is not universal Android compatibility certification.

The release smoke gate uses the actual native toolbar, WebView and bundled worker, with a loopback-only fixture server. It tracks Activity lifecycle changes and deliberately recreates the Activity before Developer setup and after a saved capture. Stale WebView evaluations are rejected; Run/Capture are not blindly retried. Both lifecycle and extraction/persistence success markers are required before signing or uploading the `Nous-Android` artifact. A failed Android job cannot publish APKs or block the independent Safari lane. Failed-run APKs in diagnostics are debugging material, not validated release downloads.
