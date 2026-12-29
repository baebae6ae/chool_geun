"""드래곤 그림 다듬기: 렌더링한 L-*.png를 색보정·자르기 해서 public/dragon/*.webp와 자리표(art.ts)로 만든다
사용: python scripts/dragon/pack.py <렌더 폴더>"""
import hashlib, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as blur
src = sys.argv[1]; root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
out = f'{root}/public/dragon'; os.makedirs(out, exist_ok=True)
NAMES = ['bg', 'bolt', 'stone', 'stone2', 'hold', 'loom', 'roar', 'claw', 'foot', 'tail', 'eye', 'tie']
def grade(im, full):
    a = np.asarray(im.convert('RGBA'), float) / 255; al = a[..., 3:]; c = a[..., :3] ** 2.2; h, w, _ = c.shape; k = w / 720
    hot = np.clip((c[..., 0] - .32) / .5, 0, 1) * np.clip((c[..., 0] - c[..., 2]) * 2.5, 0, 1)
    br = c * al * hot[..., None] * np.array([1, .55, .25]); b = sum(np.stack([blur(br[..., i], s * k) for i in range(3)], -1) * q for s, q in ((4, .28), (16, .32), (55, .5 if full else .15)))
    c = c + b; l = (c @ np.array([.2, .7, .1]))[..., None]; warm = np.clip((c[..., :1] - c[..., 2:]) * 4, 0, 1); c = np.clip(l + (c - l) * (1.10 + .35 * warm), 0, None)
    if full: y, x = np.mgrid[-1:1:h * 1j, -1:1:w * 1j]; c *= (1 - .35 * np.clip(np.hypot(x * .8, y * .85) - .4, 0, 1) ** 1.3)[..., None]
    c = c / (1 + np.clip(c - .75, 0, None) * .6); c = np.clip(c, 0, 1) ** (1 / 2.2); c = c + (c * c * (3 - 2 * c) - c) * .35
    if full: c = c + np.random.default_rng(1).normal(0, .008, (h, w, 1))
    return Image.fromarray((np.clip(np.concatenate([c, al], -1), 0, 1) * 255).round().astype('uint8'), 'RGBA')
ORIGIN = {'tail': (288, 0), 'claw': (0, 384)}  # 무대(720×1280)보다 넓게 찍은 그림에서 무대 왼쪽 위의 자리
rows = []; total = 0
for n in NAMES:
    full = n in ('bg', 'bolt', 'eye'); p = f'{src}/L-{n}.png'
    if not os.path.exists(p): p = f'{src}/L-{n}-p.png'; print('임시', n)
    im = grade(Image.open(p).resize((720, 1280), Image.LANCZOS) if p.endswith('-p.png') else Image.open(p), full); W, H = im.size
    if full: box = (0, 0, W, H); im = im.convert('RGB')
    else:
        m = np.asarray(im)[..., 3] > 6; ys, xs = np.where(m.any(1))[0], np.where(m.any(0))[0]; box = (int(xs[0]), int(ys[0]), int(xs[-1]) + 1, int(ys[-1]) + 1); im = im.crop(box)
    im.save(f'{out}/{n}.webp', quality=90 if n in ('bg', 'bolt') else 80, method=6, alpha_quality=85); s = os.path.getsize(f'{out}/{n}.webp'); total += s; print(n, im.size, s // 1024, 'KB')
    r = lambda v, d: f'{v / d:.4f}'.rstrip('0').rstrip('.') or '0'; SW, SH = 720, 1280; ox, oy = ORIGIN.get(n, (0, 0))
    rows.append(f"  {n}: {{ x: {r(box[0] - ox, SW)}, y: {r(box[1] - oy, SH)}, w: {r(box[2] - box[0], SW)}, h: {r(box[3] - box[1], SH)} }},")
ver = hashlib.sha1(b''.join(open(f'{out}/{n}.webp', 'rb').read() for n in NAMES)).hexdigest()[:8]
open(f'{root}/src/components/dragon/art.ts', 'w').write("/** 드래곤 그림이 무대(9:16)에서 놓이는 자리 0~1. scripts/dragon/pack.py가 만든다 */\nexport const LAYERS = {\n" + '\n'.join(rows) + "\n} as const;\nexport type Layer = keyof typeof LAYERS;\n/** 불이 나오는 입 */\nexport const MOUTH: [number, number] = [0.55, 0.305];\n/** 그림이 바뀌면 달라진다. 저장된 옛 그림이 새 자리에 끼워지지 않게 주소에 붙인다 */\nexport const ART_V = '" + ver + "';\n")
print(total // 1024, 'KB')
