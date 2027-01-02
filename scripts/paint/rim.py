"""햄스터 몸 가장자리에 묻는 불빛 (rim-몸통-방향). 몸통 윤곽은 모든 종이 같아서 6장이면 된다: python3 scripts/paint/rim.py"""
import json, pathlib
import cv2, numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / 'src/assets/paint'
BOX = {'body': [0, 12, 120, 106], 'side': [0, 14, 140, 88], 'loaf': [4, 32, 132, 68]}
box = json.loads((OUT / 'box.json').read_text())
for part, b in BOX.items():
    a = cv2.imread(str(next((ROOT / 'public/fur').glob(f'*/hamster-natural-{part}.webp'))), -1)[..., 3].astype(np.float32) / 255
    a = cv2.resize(a, (b[2] * 3, b[3] * 3), interpolation=cv2.INTER_AREA)
    h, w = a.shape
    pad = 60
    A = cv2.copyMakeBorder(a, pad, pad, pad, pad, cv2.BORDER_CONSTANT)
    for side, d in (('l', 1), ('r', -1)):
        def shifted(dx, dy, blur):
            m = cv2.warpAffine(A, np.float32([[1, 0, dx * d], [0, 1, dy]]), (w + 2 * pad, h + 2 * pad))
            return cv2.GaussianBlur(m, (0, 0), blur)
        # 얇고 밝은 테두리 + 안쪽으로 번지는 온기. 불은 아래쪽 옆에 있어서 아래로 갈수록 밝다
        edge = np.clip(1 - shifted(10, -4, 2.6), 0, 1) ** 1.6
        wash = np.clip(1 - shifted(40, -8, 17), 0, 1) ** 1.5
        g = (1.15 * edge + 0.85 * wash).clip(0, 1)[pad:-pad, pad:-pad]
        y = np.linspace(0, 1, h)[:, None]
        al = a * g * np.clip(0.35 + y * 0.9, 0, 1)
        t = (edge[pad:-pad, pad:-pad])[..., None]
        rgb = np.float32([255, 138, 48]) * (1 - t) + np.float32([255, 206, 128]) * t
        cv2.imwrite(str(OUT / f'rim-{part}-{side}.webp'), np.dstack([rgb[..., ::-1], al * 255]).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 82])
        box[f'rim-{part}-{side}'] = [float(v) for v in b]
(OUT / 'box.json').write_text(json.dumps(box, separators=(',', ':')) if '\n' not in (OUT / 'box.json').read_text().strip() else json.dumps(box, indent=1))
