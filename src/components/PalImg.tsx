import { palUrl } from '../domain/pals';

/** 작은 친구 그림. 가끔 눈을 깜빡인다 (그림을 못 받으면 숨긴다) */
export function PalImg({ id, still = false }: { id: string; still?: boolean }) {
  const hide = (e: React.SyntheticEvent<HTMLImageElement>) => { e.currentTarget.style.visibility = 'hidden'; };
  return (
    <span className="pal-img" aria-hidden>
      <img src={palUrl(id)} alt="" draggable={false} onError={hide} />
      {!still && <img className="pal-blink" src={palUrl(id, true)} alt="" draggable={false} onError={hide} style={{ animationDelay: `-${(id.charCodeAt(0) * 7 + id.charCodeAt(1) * 3) % 47 / 10}s` }} />}
    </span>
  );
}
