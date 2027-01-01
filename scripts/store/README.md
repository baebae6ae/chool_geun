# 스토어 그림 만들기 (개발용)

작업 폴더(`STORE_ART`, 기본 `/tmp/store-art`)의 `fonts/`에 `Jua.ttf`(구글 폰트)와 `PretendardVariable.woff2`(npm pretendard)를 넣고 개발 서버를 `--port 5179`로 띄운 뒤, 저장소 맨 위에서 순서대로 실행한다. playwright가 필요하다.

1. `mkdir -p $STORE_ART/cap $STORE_ART/icon`
   그리고 `node scripts/store/promo-hi.mjs` — 줄이기 전 크기의 그림 (아래 단계가 전부 이 그림을 쓴다. 앱 그림이 바뀌면 다시)
2. `node scripts/store/capture.mjs` — 앱 화면 찍기 (일부만: `capture.mjs cider,theater`). 썰 극장은 여러 장 찍히니 고른 번호를 `compose.mjs`에 적는다
3. `node scripts/store/art.mjs` — 캐릭터·방·배경(앱에 그려 둔 집·사무실·거리)
4. `node scripts/store/icon.mjs` — 아이콘 시안 (전에 만든 `icon/p-*.png`는 지우고)
5. `node scripts/store/apply-icon.mjs` — 고른 아이콘(손 흔들기)을 웹·앱·스토어 파일에 전부 적용
6. `node scripts/store/compose.mjs store/screenshots` — 문구와 합치기 (가로 그래픽 두 장은 `store/`로 옮긴다. 아이콘이 들어가므로 마지막에)

## 홍보 영상 (`store/promo-video-1080p.mp4`)

장면 구성은 `src/dev/Promo.tsx` (`?promo`로 바로 볼 수 있다. 앱 장면은 아래 2번을 해야 나온다). 효과음은 월급날 연출 소리를 그대로 쓰고 배경음악은 없다.

배경은 앱에 그려 둔 장소(썰 극장 세트)를 그대로 쓰고, 월급 장면은 아래 「휴대폰 쇼츠」와 같은 방법으로 찍은 진짜 앱 화면이다. 돈 버는 앱으로 보이지 않게 동전을 뿌리거나 "벌었다"고 말하지 않는다.

1. `mkdir -p $STORE_ART/clip && node scripts/store/promo-hi.mjs` — 크게 확대해도 깨끗한 그림 (앱 그림을 줄이기 전 크기로 `$STORE_ART/hi2`에. 앱 그림이 바뀌면 다시)
2. `node scripts/store/promo-clips.mjs theater,dragon` — 앱 장면 찍기. 이야기 속도가 바뀌면 `Promo.tsx`의 `REEL`(잘라 쓰는 시각)도 맞춘다
   월급 장면: `node scripts/store/film/clips.mjs promo && V=promo node scripts/store/film/film.mjs frames 32 && ln -s $STORE_ART/film/out-promo $STORE_ART/clip/money`
3. `node scripts/store/promo.mjs still 1,5,9` — 원하는 초만 확인
4. `node scripts/store/promo.mjs frames && node scripts/store/promo.mjs audio`
5. `ffmpeg -framerate 30 -i $STORE_ART/frames/%04d.jpg -i $STORE_ART/promo.wav -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p" -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -crf 22 -preset medium -c:a aac -b:a 160k -shortest -movflags +faststart store/promo-video-1080p.mp4`

## 세로 쇼츠 (`store/shorts/`)

장면 구성은 `src/dev/Shorts.tsx` (`?shorts&v=toilet|meeting|second|coffee`). 만들 때 지킬 것:

- 언제나 중심 기능(내 월급을 시간으로 계산해 실시간으로 본다)이 주인공. 드래곤·썰 같은 재미 기능은 양념으로만.
- 돈을 벌어 주는 앱으로 보이면 안 된다. 숫자판에는 "○○분 치 월급"과 기준 월급을 적는다.
- 마지막 말이 첫 말로 이어져 한 문장이 된다. 말줄임표는 붙이지 않는다.

(지금 쓰는 쇼츠는 아래 「휴대폰 쇼츠」다. 이 방식은 예전 것)

홍보 영상 1번까지 해 둔 뒤 (편마다 `V=toilet` 처럼 바꿔 가며):

1. `node scripts/store/shorts-clips.mjs` — 앱의 홈 화면을 세로로 찍기 (찍는 동안 소스를 고치면 화면이 깨진다)
2. `SHORTS=$V node scripts/store/promo.mjs still 0,5,10` — 확인
3. `SHORTS=$V node scripts/store/promo.mjs frames && SHORTS=$V node scripts/store/promo.mjs audio`
4. 홍보 영상 5번과 같은 ffmpeg 명령에서 `frames` → `shorts-$V-frames`, `promo.wav` → `shorts-$V.wav`

## 휴대폰 쇼츠 (`scripts/store/film/`)

캐릭터를 화면 가득 키워 연기시키면 그림판 애니메이션처럼 보인다. 영상의 주인공은 **휴대폰 속 진짜 앱 화면**이고, 햄스터는 앱에서 보이는 크기 그대로만 나온다. 휴대폰은 늘 같은 자리에 있고 장소와 햇빛만 바뀐다.

- `videos.mjs` 네 편(toilet·meeting·second·coffee)의 대본: 장면·자막·카메라·효과음 / `film.frag` 휴대폰·소품·장소·빛 / `clips.mjs` 앱 화면 녹화 / `film.mjs` 찍기
- 앱 화면은 지어내지 않는다. 시계를 빨리 돌려 진짜로 일어나는 일만 찍는다 (커피값을 정해 두고 9시 15분이 되면 "다 벌었어요!"로 바뀌는 것도 진짜 화면).
- 마지막 장면(`loop`)의 끝 시각 = 첫 장면의 시작 시각. 두 장면은 `clips.mjs`에서 끊지 않고 한 번에 찍어 햄스터 자세까지 이어진다 (`toilet`·`m1`·`s1`·`c1`은 각 loop 장면을 다시 찍으면 따라온다). 장면 길이를 바꾸면 `clips.mjs`에서 시작 시각도 맞춘다.

1. 개발 서버를 켜고 `node scripts/store/film/clips.mjs` (일부만: `clips.mjs c1,loop`)
2. `V=toilet node scripts/store/film/film.mjs still 0.9,6.4,12 40` — 확인
3. `V=toilet node scripts/store/film/film.mjs audio`, `V=toilet node scripts/store/film/film.mjs frames 32` (일부만 다시: `frames 32 300-420`. 네 편을 동시에 돌리면 빠르다)
4. `ffmpeg -framerate 30 -i $STORE_ART/film/out-$V/%04d.jpg -i $STORE_ART/film/sound-$V.wav -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,hqdn3d=2:1.5:3:3,format=yuv420p" -c:v libx264 -crf 20 -maxrate 10M -bufsize 20M -color_range tv -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 160k -movflags +faststart -shortest out.mp4`
