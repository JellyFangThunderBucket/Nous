#!/bin/bash
set -euo pipefail
IOS_ROOT="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$IOS_ROOT/.." && pwd)"
BUILD_ROOT="${NOUS_IOS_BUILD_ROOT:-$IOS_ROOT/build}"
OUTPUT_ROOT="${NOUS_IOS_OUTPUT_ROOT:-$IOS_ROOT/dist}"
cd "$REPO_ROOT"
node build.cjs
node ios-safari/build.cjs --check
python3 ios-safari/generate-project.py --check
mkdir -p "$BUILD_ROOT" "$OUTPUT_ROOT"
xcodebuild -version
xcodebuild -project "$IOS_ROOT/Nous.xcodeproj" -scheme Nous -configuration Release \
  -sdk iphoneos -destination 'generic/platform=iOS' \
  -archivePath "$BUILD_ROOT/Nous.xcarchive" -derivedDataPath "$BUILD_ROOT/DerivedData" \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY= archive \
  | tee "$BUILD_ROOT/xcodebuild.log"
python3 "$IOS_ROOT/package.py" --app "$BUILD_ROOT/Nous.xcarchive/Products/Applications/Nous.app" --output "$OUTPUT_ROOT/Nous.ipa"
