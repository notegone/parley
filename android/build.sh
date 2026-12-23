#!/usr/bin/env bash
# Builds Parley.apk with the tools in Debian/Ubuntu's own archive, no Android Studio needed:
#   sudo apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java default-jdk-headless
# Key: set PARLEY_KEY to your keystore. Updates only install over the old app if signed with the same key.
set -euo pipefail
cd "$(dirname "$0")"
JAR=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
[ -f "$JAR" ] || JAR=/usr/share/java/android-23.jar
KEY=${PARLEY_KEY:-$HOME/.parley/parley.jks}; PASS=${PARLEY_PASS:-parley-local}
if [ ! -f "$KEY" ]; then mkdir -p "$(dirname "$KEY")"; keytool -genkeypair -keystore "$KEY" -storepass "$PASS" -keypass "$PASS" -alias parley -keyalg RSA -keysize 3072 -validity 11000 -dname "CN=Parley" 2>/dev/null; echo "Made a new signing key at $KEY. Keep it."; fi
rm -rf out; mkdir -p out/gen out/cls
aapt package -f -m -J out/gen -M AndroidManifest.xml -S res -A assets -I "$JAR" -F out/a.apk
javac -nowarn -encoding UTF-8 --release 8 -cp "$JAR" -d out/cls $(find java out/gen -name '*.java') 2>&1 | grep -v -E 'warning|Picked up|^Note' || true
dalvik-exchange --dex --min-sdk-version=24 --output=out/classes.dex out/cls 2>&1 | grep -v 'Picked up' || true
[ -s out/classes.dex ]
(cd out && aapt add -k a.apk classes.dex >/dev/null)
zipalign -f 4 out/a.apk out/b.apk
apksigner sign --ks "$KEY" --ks-pass "pass:$PASS" --key-pass "pass:$PASS" --out ../Parley.apk out/b.apk 2>/dev/null
rm -f ../Parley.apk.idsig; rm -rf out
apksigner verify ../Parley.apk 2>/dev/null && ls -l ../Parley.apk
