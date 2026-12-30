/**
 * 드래곤 소각: 적기 → 비석이 떨어진다 → 흑룡이 내려다본다 → 내 손으로 없앤다 → 역사에서 소멸.
 * 배경·비석·용·발·꼬리는 따로 그린 3D 그림(public/dragon)이고, 비석 글자는 그 자리에서 새긴다.
 * 연출 중에 누르면 다음으로 넘어간다.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as Ptr } from 'react';
import { burnedCount, cleanWish, pickWay, suggestWishes, WISH_MAX, type Way } from '../../domain/dragon';
import type { AppState } from '../../domain/types';
import { useBackHandler } from '../../backStack';
import { buzz } from '../../haptics';
import { happyMoment } from '../../happy';
import { ART_V, LAYERS, MOUTH, type Layer } from './art';
import { engrave, loadStoneFont } from './engrave';
import { createFire } from './fire';
import { H, Stage, W, type Pt } from './stage';
import './dragon.css';

const BASE: string = import.meta.env.BASE_URL ?? './';
const url = (n: Layer) => `${BASE}dragon/${n}.webp?v=${ART_V}`;
const cache = new Map<Layer, Promise<HTMLImageElement>>();
/** 그림을 미리 풀어 둔다 (장면이 바뀔 때 깜빡이지 않게) */
function load(n: Layer): Promise<HTMLImageElement> {
  if (!cache.has(n)) {
    const img = new Image();
    img.src = url(n);
    cache.set(n, img.decode().then(() => img, () => { cache.delete(n); return img; }));
  }
  return cache.get(n)!;
}

type Phase = 'write' | 'fall' | 'eye' | 'face' | 'act' | 'gone';
const NEXT: Partial<Record<Phase, [Phase, number]>> = { fall: ['eye', 1900], eye: ['face', 1500], face: ['act', 2700] };

interface Props {
  state: AppState;
  now: number;
  /** 하나 없앨 때마다 */
  onBurn: (text: string, way: Way) => void;
  onClose: () => void;
  /** 개발용: 바로 시작할 말과 방식 */
  wish?: string;
  way?: Way;
}

export function Dragon({ state, now, onBurn, onClose, wish, way: forced }: Props) {
  const [phase, setPhase] = useState<Phase>('write');
  const [text, setText] = useState('');
  const [way, setWay] = useState<Way>('fire');
  /** 전에 없앤 횟수 */
  const [again, setAgain] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const mask = useRef<HTMLCanvasElement | null>(null);
  // 자판이 올라와도 무대는 그대로
  const [vh] = useState(() => window.innerHeight);
  useBackHandler(true, onClose);

  useEffect(() => {
    const s = new Stage(cv.current!, root.current!);
    stage.current = s;
    (['bg', 'bolt', 'stone', 'loom', 'eye', 'hold'] as Layer[]).forEach(load);
    // 폰 맨 위 시계 줄도 밤하늘 색으로
    const bar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const was = bar?.content;
    if (bar) bar.content = '#1b1e29';
    return () => {
      s.stop();
      if (bar && was) bar.content = was;
    };
  }, []);

  const start = useCallback(async (raw: string) => {
    const t = cleanWish(raw);
    if (!t) return;
    const n = burnedCount(state, t);
    const w = forced ?? pickWay(state);
    (document.activeElement as HTMLElement | null)?.blur?.();
    const need: Layer[] = w === 'fire' ? ['roar'] : w === 'claw' ? ['claw'] : w === 'stomp' ? ['foot'] : ['tail'];
    [...need, 'tie' as const].forEach(load);
    const [img] = await Promise.all([load(n ? 'stone2' : 'stone'), loadStoneFont(t)]);
    const s = stage.current;
    if (!s || !img.naturalWidth) return;
    const art = engrave(img, t);
    s.stone = art.stone;
    s.glow = art.glow;
    s.size = 1 + Math.min(0.12, n * 0.02);
    mask.current = art.mask;
    setText(t);
    setWay(w);
    setAgain(n);
    setPhase('fall');
  }, [state, forced]);

  useEffect(() => {
    if (wish) start(wish);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const s = stage.current!;
    let off = false;
    if (phase === 'fall') s.wait(620).then(async () => { if (off) return; await s.drop(); buzz([60, 40, 90]); });
    if (phase === 'eye') s.settle();
    if (phase === 'face') {
      buzz(120);
      s.shake(18);
    }
    if (phase === 'gone') {
      onBurn(text, way);
    }
    const nx = NEXT[phase];
    const id = nx ? setTimeout(() => setPhase(nx[0]), nx[1]) : phase === 'gone' ? setTimeout(onClose, 4200) : 0;
    return () => {
      off = true;
      clearTimeout(id);
      if (phase === 'gone') happyMoment();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const skip = () => {
    const nx = NEXT[phase];
    if (nx && phase !== 'fall') setPhase(nx[0]);
    if (phase === 'gone') onClose();
  };
  const done = useCallback(() => setPhase('gone'), []);
  const grow = { '--grow': 1 + Math.min(0.12, again * 0.02), '--tw': LAYERS.tail.w } as CSSProperties;

  return (
    <div className={`dragon ${phase}`} role="dialog" aria-modal="true" aria-label="드래곤 소각" style={{ '--vh': `${vh}px` } as CSSProperties} onClick={skip}>
      <div className="dr-world">
        <div className="dr-root" ref={root} style={grow}>
          <Img n="bg" />
          {phase === 'fall' && <Img n="bolt" className="dr-bolt" />}
          {(phase === 'write' || (phase === 'act' && way !== 'stomp')) && <Img n="loom" className="dr-loom" />}
          {phase === 'act' && way === 'fire' && <Img n="roar" className="dr-roar" />}
          {phase === 'act' && way === 'tail' && <div className="dr-flip"><Img n="tail" className="dr-tail" /></div>}
          <canvas ref={cv} className="dr-canvas" />
          {phase === 'face' && <Img n="hold" className="dr-hold" />}
          {phase === 'act' && way === 'claw' && <Img n="claw" className="dr-claw" />}
          {phase === 'act' && way === 'stomp' && <Img n="foot" className="dr-foot" />}
          {phase === 'eye' && <Img n="eye" className="dr-eye" />}
          {phase === 'gone' && <Img n="tie" className="dr-tie" />}
          {phase === 'act' && <Act way={way} stage={stage.current!} mask={mask.current!} root={root.current!} onDone={done} />}
        </div>
      </div>

      {phase === 'write' && !wish && <Write state={state} now={now} onStart={start} />}
      {phase === 'face' && (
        <div className="dr-title">
          <small>{again ? '끈질긴 저주' : '천 년의 저주'}</small>
          <b>{again ? `${again}번째 부활` : '강림'}</b>
        </div>
      )}
      {phase === 'gone' && (
        <div className="dr-title low" aria-live="polite">
          <b>『{text}』</b>
          <b>{again ? `${again + 1}번째 소멸.` : '역사에서 소멸.'}</b>
        </div>
      )}
      <button type="button" className="dr-close" onClick={(e) => { e.stopPropagation(); onClose(); }} aria-label="닫기">✕</button>
    </div>
  );
}

/** 무대 위 제자리에 놓는 그림 한 겹 */
function Img({ n, className = '' }: { n: Layer; className?: string }) {
  const l = LAYERS[n];
  return <img className={`dr-img ${className}`} src={url(n)} alt="" draggable={false} style={{ left: `${l.x * 100}%`, top: `${l.y * 100}%`, width: `${l.w * 100}%`, height: `${l.h * 100}%` }} />;
}

function Write({ state, now, onStart }: { state: AppState; now: number; onStart: (t: string) => void }) {
  const [v, setV] = useState('');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const chips = useMemo(() => suggestWishes(state, now), []);
  return (
    <form
      className="dr-write"
      onClick={(e) => e.stopPropagation()}
      onSubmit={(e) => {
        e.preventDefault();
        onStart(v);
      }}
    >
      <label htmlFor="dr-wish">오늘 무엇을 없앨까?</label>
      <span className="dr-field">
        <input id="dr-wish" value={v} maxLength={WISH_MAX} autoComplete="off" enterKeyHint="go" onChange={(e) => setV(e.target.value)} />
        <button type="submit" disabled={!cleanWish(v)}>없애기</button>
      </span>
      <span className="dr-chips">
        {chips.map((c) => <button key={c} type="button" onClick={() => onStart(c)}>{c}</button>)}
      </span>
    </form>
  );
}

const HINT: Record<Way, string> = { fire: '꾹 누르고 있기', claw: '비석을 긋기', stomp: '두드리기', tail: '옆으로 밀기' };
const HITS = { claw: 3, stomp: 5 };

/** 직접 없애기 */
function Act({ way, stage, mask, root, onDone }: { way: Way; stage: Stage; mask: HTMLCanvasElement; root: HTMLElement; onDone: () => void }) {
  const [hint, setHint] = useState(true);
  const glBox = useRef<HTMLDivElement>(null);
  const press = useRef(false);
  const from = useRef<Pt | null>(null);
  const hits = useRef(0);
  const busy = useRef(false);
  const ended = useRef(false);
  const el = (c: string) => root.querySelector<HTMLElement>(c);
  const at = (e: { clientX: number; clientY: number }): Pt => {
    const r = root.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
  };
  const finish = (ms: number) => {
    if (ended.current) return;
    ended.current = true;
    stage.wait(ms).then(onDone);
  };

  // 화염: 누르는 동안 불길이 세지고, 글자부터 녹아내린다
  useEffect(() => {
    if (way !== 'fire') return;
    const b = stage.box();
    const cv = document.createElement('canvas');
    cv.className = 'dr-canvas';
    glBox.current!.replaceChildren(cv);
    let fire = createFire(cv, stage.stone!, mask, [b.x / W, b.y / H, b.w / W, b.h / H], MOUTH);
    // 그래픽이 끊기면 빈 화면 대신 간단한 연출로
    cv.addEventListener('webglcontextlost', () => {
      fire = null;
      cv.remove();
    });
    if (!fire) cv.remove();
    const roar = el('.dr-roar')!;
    let raf = 0;
    let last = 0;
    let jet = 0;
    let heat = 0;
    let t = 0;
    let tick = 0;
    const loop = (ms: number) => {
      const dt = Math.min(0.25, (ms - (last || ms)) / 1000);
      last = ms;
      t += dt;
      const on = press.current && heat < 1;
      jet += ((on ? 1 : 0) - jet) * (1 - Math.exp(-dt * (on ? 5 : 7)));
      roar.style.opacity = jet > 0.06 ? '1' : '0';
      if (jet > 0.6) {
        heat = Math.min(1, heat + dt / 2.7);
        stage.shake(5);
        if ((tick += dt) > 0.12) {
          tick = 0;
          buzz(25);
          stage.sparks(b.x + b.w * (0.2 + 0.6 * Math.random()), b.y + b.h * 0.35, 5, 600);
        }
      }
      if (heat > 0) stage.show = !fire;
      if (fire && !fire.draw(ms / 1000, heat, jet < 0.01 ? 0 : jet)) {
        // 제일 낮은 해상도로도 버거운 폰: 불길 대신 비석이 타 없어지는 간단한 연출
        fire = null;
        cv.remove();
      }
      if (fire) stage.scale = 1;
      else stage.scale = 1 - heat;
      if (heat >= 1) {
        stage.show = false;
        if (!ended.current) {
          stage.sparks(W / 2, b.y + b.h * 0.7, 90, 700);
          stage.dust(W / 2, b.y + b.h, 16, b.w * 0.5);
        }
        finish(1000);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      cv.remove();
      fire?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** 발톱 끝을 이 자리로 */
  const reach = (p: Pt, ms = 0) => {
    const c = el('.dr-claw');
    if (c) {
      c.style.transition = ms ? `transform ${ms}ms cubic-bezier(.3,0,.3,1)` : 'none';
      c.style.transform = `translate(${((p[0] / W - 0.34) / LAYERS.claw.w) * 100}%, ${((p[1] / H - 0.72) / LAYERS.claw.h) * 100}%)`;
    }
  };
  useEffect(() => {
    if (way === 'claw') {
      reach([W * 1.1, H * 0.1]);
      requestAnimationFrame(() => requestAnimationFrame(() => reach([W * 0.66, H * 0.47], 500)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const claw = (a: Pt, b: Pt) => {
    if (ended.current) return;
    stage.slash(a, b);
    buzz(70);
    if (++hits.current >= HITS.claw) {
      ended.current = true;
      stage.wait(260).then(() => {
        stage.crumble();
        buzz([80, 40, 120]);
        reach([W * 1.2, H * 0.1], 500);
        stage.wait(1300).then(onDone);
      });
    }
  };

  const stomp = async () => {
    if (busy.current || ended.current) return;
    busy.current = true;
    const n = ++hits.current;
    const foot = el('.dr-foot')!;
    const b = stage.box();
    const put = (k: number) => (foot.style.transform = `translateY(${k}%)`);
    const top = -((1 - stage.sink) * b.h * 0.97) / (LAYERS.foot.h * H) * 100;
    const UP = -76;
    foot.style.animation = 'none';
    await stage.tween(110, (k) => put(UP + (top - UP) * k * k));
    const s0 = stage.sink;
    const s1 = n >= HITS.stomp ? 1 : n * 0.19;
    stage.shake(26 + n * 4);
    stage.dust(W / 2, H * 0.94, 18, b.w * 0.6);
    stage.rocks(W / 2, H * 0.94, 16 + n * 3, 700, b.w * 0.55);
    buzz(60 + n * 15);
    await stage.tween(130, (k) => {
      stage.sink = s0 + (s1 - s0) * (1 - (1 - k) ** 3);
      stage.rot = (n % 2 ? 1 : -1) * 0.03 * k * (n < HITS.stomp ? 1 : 0);
      put(top + ((s1 - s0) * b.h * 0.97) / (LAYERS.foot.h * H) * 100 * (1 - (1 - k) ** 3));
    });
    if (n >= HITS.stomp) {
      stage.show = false;
      finish(900);
      return;
    }
    const y = -((1 - s1) * b.h * 0.97) / (LAYERS.foot.h * H) * 100;
    await stage.tween(230, (k) => put(y + (UP - y) * (1 - (1 - k) ** 2)));
    busy.current = false;
  };

  const tail = async (dir: 1 | -1) => {
    if (busy.current || ended.current) return;
    busy.current = ended.current = true;
    const t = el('.dr-tail')!;
    t.style.animation = 'none';
    // x: 그림을 무대 너비의 몇 %만큼 밖으로 뺄지. -30보다 작으면 꼬리의 잘린 밑동이 화면에 들어온다
    const put = (x: number, r: number) => (t.style.transform = `translateX(${x / LAYERS.tail.w}%) rotate(${r}deg)`);
    // 꼬리는 왼쪽에서 기다린다. 왼쪽으로 밀면 얼른 빠져서 오른쪽에서 들어온다
    const back = dir > 0 ? 100 : 140;
    await stage.tween(dir > 0 ? 240 : 170, (k) => put(68 + k * (back - 68), 1 + 7 * k));
    if (dir < 0) t.parentElement!.style.transform = 'none';
    await stage.tween(130, (k) => put(back - (back - 22) * k * k, 8 - 6 * k));
    buzz([110, 30, 60]);
    const fly = stage.launch(dir < 0 ? -1 : 1);
    await stage.tween(260, (k) => put(22 - 44 * (1 - (1 - k) ** 2), 2 - 12 * k));
    await stage.tween(420, (k) => put(-22 + 172 * k * k, -10));
    t.style.visibility = 'hidden';
    await fly;
    stage.wait(750).then(onDone);
  };

  const down = (e: Ptr) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setHint(false);
    press.current = true;
    from.current = at(e);
    if (way === 'stomp') stomp();
    if (way === 'claw' && !ended.current) reach(from.current, 90);
  };
  const move = (e: Ptr) => {
    const a = from.current;
    if (!press.current || !a) return;
    const p = at(e);
    if (way === 'claw' && !ended.current) {
      reach(p);
      if (Math.hypot(p[0] - a[0], p[1] - a[1]) > W * 0.42) {
        claw(a, p);
        from.current = null;
      }
    }
    if (way === 'tail' && Math.abs(p[0] - a[0]) > W * 0.16) {
      from.current = null;
      tail(p[0] > a[0] ? 1 : -1);
    }
  };
  const up = (e: Ptr) => {
    const a = from.current;
    if (way === 'claw' && a) {
      const p = at(e);
      if (Math.hypot(p[0] - a[0], p[1] - a[1]) > W * 0.14) claw(a, p);
      else setHint(true);
    }
    if (way === 'tail' && a) setHint(true);
    press.current = false;
    from.current = null;
  };
  /** 글쇠로도 할 수 있게 */
  const key = (e: React.KeyboardEvent, on: boolean) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    press.current = on;
    if (!on || e.repeat) return;
    setHint(false);
    if (way === 'stomp') stomp();
    if (way === 'tail') tail(1);
    if (way === 'claw') {
      const k = hits.current;
      claw([W * 0.15, H * (0.66 + k * 0.08)], [W * 0.85, H * (0.9 - k * 0.09)]);
    }
  };

  return (
    <>
      {way === 'fire' && <div ref={glBox} className="dr-canvas" />}
      <button type="button" autoFocus className="dr-touch" aria-label={HINT[way]} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={(e) => key(e, true)} onKeyUp={(e) => key(e, false)} onContextMenu={(e) => e.preventDefault()} />
      {hint && <span className={`dr-hint ${way}`} aria-hidden><i />{HINT[way]}</span>}
    </>
  );
}
