#!/bin/bash
K="$1"; P=my.ktlabs.sukukataria
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell am start -W -n $P/.MainActivity; sleep 14
adb exec-out screencap -p > "$K/e1.png"
adb forward tcp:9222 localabstract:webview_devtools_remote_$(adb shell pidof $P | tr -d '\r')
node --experimental-websocket android/uji-webview.mjs "$K" 2>&1 | tee "$K/webview.txt"
adb exec-out screencap -p > "$K/e4.png"
adb shell input keyevent 4; sleep 2; adb exec-out screencap -p > "$K/e5.png"
adb shell dumpsys activity activities | grep -m3 -i 'topResumed\|mResumed' > "$K/selepas-kembali.txt"
adb logcat -d | grep -iE "$P|AndroidRuntime|chromium" | tail -60 > "$K/logcat.txt"
exit 0
