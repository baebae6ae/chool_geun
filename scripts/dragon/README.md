# 흑룡 그림 다시 만들기
Blender(bpy)로 조각한 흑룡을 장면별 겹으로 렌더링한다. `bpy numpy scipy scikit-image pillow`가 필요하다.

1. 빈 폴더에서 `python <repo>/scripts/dragon/shot.py <이름> 720 1280 36` → `L-<이름>.png`
   이름: bg bolt stone stone2 hold loom roar claw foot tail eye tie (한 장에 1~3분)
2. `python scripts/dragon/pack.py <그 폴더>` → `public/dragon/*.webp`와 `src/components/dragon/art.ts`

- `dragon.py`: 공통 도구(표면 조각, 비늘·가시 배치, 카메라·조명) / `bk.py`: 머리·재질 / `lay.py`: 몸·손·비석·땅·하늘 / `shot.py`: 장면별 자세
- 미리보기: `http://localhost:5179/?dragon&wish=프린터 또 걸림&way=fire|claw|stomp|tail&count=3`
