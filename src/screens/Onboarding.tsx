/** 처음 온 사람: 한 화면에 하나씩만 묻는다 (친구 → 월급 → 시간). 나머지는 기본값으로 두고 설정에서 고친다 */
import { TimeField } from '../components/Field';
import { useRef, useState, type CSSProperties } from 'react';
import { loadBackupFile } from '../backup';
import { useBackHandler } from '../backStack';
import { ContactLink } from '../components/ContactLink';
import { earRise, FaceEars, furCard } from '../components/FaceEars';
import { HamsterSprite, type FrontAction } from '../components/hamster/HamsterSprite';
import { SPECIES } from '../domain/customization';
import { formatWon } from '../domain/records';
import { hourlyWage, netOptionsOf, validateSchedule } from '../domain/schedule';
import { estimateNet } from '../domain/tax';
import type { Customization, Settings, Species } from '../domain/types';
import { PRIVACY_URL } from '../platform';
import { DEFAULT_SETTINGS } from './SettingsForm';

/** 이름을 직접 짓지 않으면 고른 친구에 맞춰 붙는 이름 */
const PET_NAME: Record<Species, string> = { hamster: '도토리', rabbit: '당근이', bird: '콩알이', cat: '참치', lop: '감자' };
const FRIENDS = SPECIES.filter((s) => !s.hidden);
const MAX_PAY = 9_999_999_999;
const STEPS = 3;

/** 40,000,000 → 4,000만 원 (0을 세지 않아도 되게) */
const manWon = (n: number) => {
  const eok = Math.floor(n / 1e8);
  const man = Math.floor((n % 1e8) / 1e4);
  return [eok && `${eok}억`, man && `${man.toLocaleString('ko-KR')}만`].filter(Boolean).join(' ') + ' 원';
};

export function Onboarding({ custom: initial, onStart }: { custom: Customization; onStart: (s: Settings, c: Customization) => void }) {
  const [step, setStep] = useState(0);
  const [custom, setCustom] = useState(initial);
  const [s, setS] = useState<Settings>(DEFAULT_SETTINGS);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const species = custom.species ?? 'hamster';
  const annual = s.payMode === 'annual';
  const pay = (annual ? s.annualSalary : s.salary) ?? 0;
  const hourly = hourlyWage(s);
  const set = (patch: Partial<Settings>) => {
    setError(null);
    setS((p) => ({ ...p, ...patch }));
  };
  const go = (n: number) => {
    setError(null);
    setStep(n);
    window.scrollTo(0, 0);
  };
  useBackHandler(step > 0, () => go(step - 1));

  const next = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1 && pay <= 0) return setError(annual ? '연봉을 알려 주세요.' : '월급을 알려 주세요.');
    if (step < STEPS - 1) return go(step + 1);
    const err = validateSchedule(s);
    if (err) return setError(err);
    onStart({ ...s, hamsterName: name.trim() || PET_NAME[species] }, custom);
  };
  const load = async (f: File | undefined) => {
    if (!f) return;
    try {
      await loadBackupFile(f);
    } catch (e) {
      setError((e as Error).message);
    }
    if (file.current) file.current.value = '';
  };
  const time = (k: 'workStart' | 'workEnd' | 'lunchStart' | 'lunchEnd', label: string) => (
    <label>
      {label}
      <TimeField value={s[k]} onChange={(v) => set({ [k]: v })} required />
    </label>
  );
  const action: FrontAction = step === 0 ? 'wave' : 'idle';

  return (
    <form className="ob" onSubmit={next}>
      <header className="ob-top">
        {step > 0 ? (
          <button type="button" className="icon-btn" onClick={() => go(step - 1)} aria-label="이전">
            ‹
          </button>
        ) : (
          <b>월급 햄스터</b>
        )}
        <span className="ob-dots" role="img" aria-label={`${STEPS}단계 중 ${step + 1}단계`}>
          {Array.from({ length: STEPS }, (_, i) => (
            <i key={i} className={i <= step ? 'on' : ''} />
          ))}
        </span>
      </header>

      <div className="ob-body" key={step}>
        {step === 0 && (
          <>
            <h1>누구랑 출근할래요?</h1>
            <div className="ob-stage">
              <HamsterSprite custom={custom} pose={{ pose: 'front', action }} />
            </div>
            <div className="ob-friends" role="radiogroup" aria-label="같이 출근할 친구">
              {FRIENDS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={species === f.id}
                  className={species === f.id ? 'on' : ''}
                  onClick={() => setCustom((c) => ({ ...c, species: f.id }))}
                >
                  <span className="ob-mini">
                    <HamsterSprite custom={{ ...custom, species: f.id }} pose={{ pose: 'front', action: 'idle' }} />
                  </span>
                  {f.label}
                </button>
              ))}
            </div>
            <label className="ob-name">
              이름
              <input type="text" maxLength={10} value={name} placeholder={PET_NAME[species]} onChange={(e) => setName(e.target.value)} />
            </label>
          </>
        )}

        {step === 1 && (
          <>
            <h1>얼마 받고 다녀요?</h1>
            <div className="ob-face" style={{ '--fur': furCard(custom), '--ear': `${earRise(custom)}px` } as CSSProperties}>
              <FaceEars custom={custom} />
              <span className="hero-face"><i /><i /></span>
              <small>1시간 일하면</small>
              <b aria-live="polite">{formatWon(Math.round(hourly))}</b>
            </div>
            <section className="card form ob-card">
              <div className="seg" role="radiogroup" aria-label="급여 입력 방식">
                <button type="button" role="radio" aria-checked={annual} className={annual ? 'on' : ''} onClick={() => set({ payMode: 'annual' })}>
                  연봉
                </button>
                <button type="button" role="radio" aria-checked={!annual} className={!annual ? 'on' : ''} onClick={() => set({ payMode: 'monthly' })}>
                  월급
                </button>
              </div>
              <label>
                {annual ? '세전 연봉' : '통장에 찍히는 월급'}
                <span className="goal-price">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={pay ? pay.toLocaleString('ko-KR') : ''}
                    placeholder="0"
                    onChange={(e) => {
                      const v = Math.min(MAX_PAY, Number(e.target.value.replace(/\D/g, '')) || 0);
                      set(annual ? { annualSalary: v, netOverride: null } : { salary: v });
                    }}
                  />
                  원
                </span>
              </label>
              {pay > 0 && (
                <p className="ob-hint">
                  <b>{manWon(pay)}</b>
                  {annual && <> · 세금 떼면 한 달에 약 {manWon(estimateNet(pay, netOptionsOf(s)).netMonthly)}</>}
                </p>
              )}
              <label>
                월급날
                <select value={s.payday} onChange={(e) => set({ payday: Number(e.target.value) })}>
                  {Array.from({ length: 31 }, (_, i) => (
                    <option key={i} value={i + 1}>매월 {i + 1}일</option>
                  ))}
                </select>
              </label>
            </section>
            <p className="ob-safe">월급은 이 기기에만 저장돼요. 저도 못 봐요.</p>
          </>
        )}

        {step === 2 && (
          <>
            <h1>몇 시에 풀려나요?</h1>
            <div className="ob-stage small">
              <HamsterSprite custom={custom} pose={{ pose: 'front', action }} />
            </div>
            <section className="card form ob-card">
              <div className="row">
                {time('workStart', '출근')}
                {time('workEnd', '퇴근')}
              </div>
              <div className="row">
                {time('lunchStart', '점심 시작')}
                {time('lunchEnd', '점심 끝')}
              </div>
              <label className="toggle">
                <input type="checkbox" checked={s.weekendWork} onChange={(e) => set({ weekendWork: e.target.checked })} />
                주말에도 일해요
              </label>
            </section>
          </>
        )}
      </div>

      <footer className="ob-foot">
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="btn primary big-btn" data-next={step < STEPS - 1 ? '' : undefined}>
          {step === 0 ? '좋아, 같이 가자' : step === 1 ? '다음' : '출근 시작하기'}
        </button>
        {step === 0 && (
          <p className="ob-links">
            <button type="button" className="link-btn" onClick={() => file.current?.click()}>
              백업 불러오기
            </button>
            {' · '}
            <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer">개인정보처리방침</a>
            {' · '}
            <ContactLink />
          </p>
        )}
        {step === 2 && <p className="ob-links">나머지는 나중에 설정에서 고칠 수 있어요</p>}
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => load(e.target.files?.[0])} />
      </footer>
    </form>
  );
}
