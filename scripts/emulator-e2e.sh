#!/usr/bin/env bash
# 에뮬레이터가 켜진 상태에서 실행: 앱 설치 → 실행 → 웹뷰에 연결해 화면 점검
set -u
PKG=io.github.baebae6ae.hamsterworklog
APK=android/app/build/outputs/apk/debug/app-debug.apk
OUT=e2e-out
mkdir -p "$OUT"

adb wait-for-device
adb shell input keyevent 82 || true
adb install -r "$APK"
# 알림 권한은 앱을 켜기 전에 미리 허용해 둔다 (실행 중에 바꾸면 앱이 다시 시작될 수 있다)
adb shell pm grant "$PKG" android.permission.POST_NOTIFICATIONS || true
adb logcat -c
adb shell am start -W -n "$PKG/.MainActivity"
sleep 12
adb exec-out screencap -p > "$OUT/01-device-launch.png"

PID=$(adb shell pidof "$PKG" | tr -d '\r')
echo "app pid=$PID"
if [ -z "$PID" ]; then
  echo "앱 프로세스가 없음 (실행 직후 종료됨)"
  adb logcat -d > "$OUT/logcat.txt"
  exit 1
fi
adb forward tcp:9222 "localabstract:webview_devtools_remote_$PID"

# 가상 폰이 죽을 때 원인을 가리려고 PC 쪽 메모리와 앱 메모리를 5초마다 남긴다
( while sleep 5; do
    echo "$(date +%T) 가상폰MB=$(ps -eo rss,args | awk '/[q]emu-system/{s+=$1} END{print int(s/1024)}') PC남음MB=$(free -m | awk '/^Mem/{print $7}') 앱KB=$(timeout 4 adb shell dumpsys meminfo "$PKG" 2>/dev/null | awk '/TOTAL PSS/{print $3; exit}')"
  done > "$OUT/memory.txt" ) &
MEM=$!

STATUS=0
if [ -n "${DRAGON_ONLY:-}" ]; then node scripts/emulator-dragon.mjs || STATUS=$?; else node scripts/emulator-e2e.mjs || STATUS=$?; fi

# 가상 폰이 죽었으면 하염없이 기다리지 않는다
timeout 30 adb exec-out screencap -p > "$OUT/99-device-final.png" || true
timeout 60 adb logcat -d > "$OUT/logcat.txt" || true
grep -E "FATAL EXCEPTION|AndroidRuntime|Capacitor|chromium.*(ERROR|Uncaught)|Console|lowmemorykiller|F DEBUG|SIGSEGV|SIGABRT" "$OUT/logcat.txt" | head -60 > "$OUT/logcat-important.txt" || true
kill "$MEM" 2>/dev/null || true
echo "----- 메모리 -----"
awk 'NR%3==1' "$OUT/memory.txt" | tail -60
tail -3 "$OUT/memory.txt"
sudo -n dmesg 2>/dev/null | grep -iE "out of memory|oom-kill|segfault|qemu" | tail -10 || true
echo "----- logcat (중요 줄) -----"
cat "$OUT/logcat-important.txt" | cut -c1-300 || true
exit $STATUS
