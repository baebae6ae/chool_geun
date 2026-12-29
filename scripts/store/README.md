# 스토어 그림 만들기 (개발용)

작업 폴더(`STORE_ART`, 기본 `/tmp/store-art`)의 `fonts/`에 `Jua.ttf`(구글 폰트)와 `PretendardVariable.woff2`(npm pretendard)를 넣고 개발 서버를 `--port 5179`로 띄운 뒤, 저장소 맨 위에서 순서대로 실행한다. playwright가 필요하다.

1. `mkdir -p $STORE_ART/cap $STORE_ART/icon`
2. `node scripts/store/capture.mjs` — 앱 화면 찍기
3. `node scripts/store/art.mjs` — 캐릭터·방 그림
4. `node scripts/store/compose.mjs store/screenshots` — 문구와 합치기 (가로 그래픽 두 장은 `store/`로 옮긴다)
5. `node scripts/store/icon.mjs` — 아이콘 시안
6. `node scripts/store/apply-icon.mjs` — 고른 아이콘을 웹·앱·스토어 파일에 전부 적용
