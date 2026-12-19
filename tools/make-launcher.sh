#!/bin/bash
# 「미르와 승민이의 100일 돌잔치.app」 을 프로젝트 폴더에 만듦 (macOS)
#   launcher.js → 앱, icon.png → 앱 아이콘
# 사용: bash tools/make-launcher.sh
set -euo pipefail

TOOLS="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$TOOLS/.." && pwd)"
APP="$ROOT/미르와 승민이의 100일 돌잔치.app"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# 1. 스크립트를 앱으로
rm -rf "$APP"
osacompile -l JavaScript -o "$APP" "$TOOLS/launcher.js"

# 2. 아이콘 (icon.png 1024×1024 → 여러 크기 → .icns)
ICONSET="$WORK/icon.iconset"
mkdir -p "$ICONSET"
for size in 16 32 128 256 512; do
  sips -z $size $size "$TOOLS/icon.png" --out "$ICONSET/icon_${size}x${size}.png" >/dev/null
  double=$((size * 2))
  sips -z $double $double "$TOOLS/icon.png" --out "$ICONSET/icon_${size}x${size}@2x.png" >/dev/null
done
iconutil -c icns "$ICONSET" -o "$APP/Contents/Resources/applet.icns"
# 최신 macOS는 기본 아이콘 묶음(Assets.car)을 먼저 쓰므로, 그 설정을 빼서 applet.icns 를 쓰게 함
plutil -remove CFBundleIconName "$APP/Contents/Info.plist" 2>/dev/null || true
rm -f "$APP/Contents/Resources/Assets.car"

# 3. 아이콘을 바꿨으니 다시 서명(이 컴퓨터용)하고 Finder 아이콘 새로고침
codesign --force --deep --sign - "$APP" >/dev/null 2>&1
touch "$APP"

echo "만들었어요: $APP"
