# 스토어 그림 만들기 (개발용)

작업 폴더(`STORE_ART`, 기본 `/tmp/store-art`)의 `fonts/`에 `Jua.ttf`(구글 폰트)와 `PretendardVariable.woff2`(npm pretendard)를 넣고 개발 서버를 `--port 5179`로 띄운 뒤, 저장소 맨 위에서 순서대로 실행한다. playwright가 필요하다.

1. `mkdir -p $STORE_ART/cap $STORE_ART/icon`
2. `node scripts/store/capture.mjs` — 앱 화면 찍기
3. `node scripts/store/art.mjs` — 캐릭터·방 그림
4. `node scripts/store/compose.mjs store/screenshots` — 문구와 합치기 (가로 그래픽 두 장은 `store/`로 옮긴다)
5. `node scripts/store/icon.mjs` — 아이콘 시안
6. `node scripts/store/apply-icon.mjs` — 고른 아이콘을 웹·앱·스토어 파일에 전부 적용

## 홍보 영상 (`store/promo-video-1080p.mp4`)

장면 구성은 `src/dev/Promo.tsx` (`?promo`로 바로 볼 수 있다. 앱 장면은 아래 2번을 해야 나온다). 효과음은 월급날 연출 소리를 그대로 쓰고 배경음악은 없다.

1. `mkdir -p $STORE_ART/hi $STORE_ART/clip && node scripts/store/promo-hi.mjs` — 크게 확대해도 깨끗한 털
2. `node scripts/store/promo-clips.mjs` — 앱 장면(썰 극장·드래곤·홈) 찍기
3. `node scripts/store/promo.mjs still 1,5,9` — 원하는 초만 확인
4. `node scripts/store/promo.mjs frames && node scripts/store/promo.mjs audio`
5. `ffmpeg -framerate 30 -i $STORE_ART/frames/%04d.jpg -i $STORE_ART/promo.wav -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p" -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -crf 22 -preset medium -c:a aac -b:a 160k -shortest -movflags +faststart store/promo-video-1080p.mp4`
