import { useRef, useState } from 'react';
import { lastBackupAt, loadBackupFile, saveBackup } from '../backup';
import { isNative, PRIVACY_URL } from '../platform';
import { formatWon } from '../domain/records';
import { hourlyWage, netOptionsOf, validateSchedule } from '../domain/schedule';
import { estimateNet } from '../domain/tax';
import type { Settings } from '../domain/types';
import { NumberField, Switch, TimeField } from '../components/Field';
import { TabIcon } from '../components/TabIcon';
import { ContactLink } from '../components/ContactLink';
import { openSheet } from '../sheets';
import { pinWidget, widgetAvailable } from '../widgetSync';

export const DEFAULT_SETTINGS: Settings = {
  salary: 3_000_000,
  payMode: 'annual',
  annualSalary: 40_000_000,
  dependents: 1,
  mealAllowance: 200_000,
  severanceIncluded: false,
  netOverride: null,
  showGross: false,
  payday: 25,
  monthWorkDays: 21,
  weekendWork: false,
  holidaysOff: true,
  workStart: '09:00',
  workEnd: '18:00',
  lunchStart: '12:00',
  lunchEnd: '13:00',
  hamsterName: '도토리',
  notifications: false,
};

interface Props {
  initial: Settings;
  onSave: (s: Settings) => void;
  onCancel?: () => void;
  onReset?: () => void;
}

/** 기획서 14. 사용자 설정 (첫 실행은 Onboarding) */
export function SettingsForm({ initial, onSave, onCancel, onReset }: Props) {
  const [s, setS] = useState<Settings>(initial);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((prev) => ({ ...prev, [k]: v }));
  /** 연봉·계산 조건이 바뀌면 직접 고친 세후 월급은 버리고 다시 자동 계산 */
  const setPay = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((prev) => ({ ...prev, [k]: v, netOverride: null }));
  const annual = s.payMode === 'annual';
  const est = estimateNet(s.annualSalary ?? 0, netOptionsOf(s));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err =
      validateSchedule(s) ??
      (annual ? (!s.annualSalary || s.annualSalary <= 0 ? '연봉을 입력해 주세요.' : null) : s.salary <= 0 ? '월급을 입력해 주세요.' : null) ??
      (s.payday < 1 || s.payday > 31 ? '급여일은 1~31일 사이예요.' : null) ??
      (s.monthWorkDays < 1 || s.monthWorkDays > 31 ? '월 근무일수는 1~31일 사이예요.' : null);
    if (err) return setError(err);
    let next = s;
    if (s.notifications && isNative) {
      try {
        const { LocalNotifications } = await import('@capacitor/local-notifications');
        const r = await LocalNotifications.requestPermissions();
        if (r.display !== 'granted') next = { ...s, notifications: false };
      } catch {
        next = { ...s, notifications: false };
      }
    } else if (s.notifications && 'Notification' in window && Notification.permission === 'default') {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') next = { ...s, notifications: false };
    }
    onSave(next);
  };

  const hourly = hourlyWage(s);

  return (
    <form className="screen settings" onSubmit={submit}>
      <header className="screen-head">
        <h1><TabIcon id="settings" /> 설정</h1>
        {onCancel && <button type="button" className="icon-btn" onClick={onCancel} aria-label="닫기">✕</button>}
      </header>

      <section className="card form">
        <div className="card-label">필수</div>
        <div className="seg" role="radiogroup" aria-label="급여 입력 방식">
          <button type="button" role="radio" aria-checked={annual} className={annual ? 'on' : ''} onClick={() => set('payMode', 'annual')}>
            연봉으로 입력
          </button>
          <button type="button" role="radio" aria-checked={!annual} className={!annual ? 'on' : ''} onClick={() => set('payMode', 'monthly')}>
            월급으로 입력
          </button>
        </div>
        {annual ? (
          <>
            <label>
              세전 연봉
              <NumberField value={s.annualSalary ?? 0} onChange={(v) => setPay('annualSalary', v)} unit="원" required />
            </label>
            {(s.annualSalary ?? 0) > 0 && (
              <div className="net-box">
                <label>
                  <span>예상 세후 월급{s.netOverride != null && <small> 직접 입력함</small>}</span>
                  <NumberField value={s.netOverride ?? est.netMonthly} onChange={(v) => set('netOverride', v || null)} unit="원" />
                </label>
                <dl className="net-sum">
                  <div><dt>세전 월급</dt><dd>{formatWon(est.grossMonthly)}</dd></div>
                  <div><dt>4대보험</dt><dd>− {formatWon(est.pension + est.health + est.care + est.employment)}</dd></div>
                  <div><dt>소득세</dt><dd>− {formatWon(est.incomeTax + est.localTax)}</dd></div>
                </dl>
                <p className="form-note">
                  {s.netOverride != null ? (
                    <button type="button" className="link-btn" onClick={() => set('netOverride', null)}>
                      자동 계산으로 되돌리기
                    </button>
                  ) : (
                    '어림한 값이에요. 명세서와 다르면 세후 월급을 직접 고쳐 주세요.'
                  )}
                </p>
                <details className="net-opts">
                  <summary>계산 조건</summary>
                  <div className="row">
                    <label>
                      부양가족 (나 포함)
                      <select value={s.dependents ?? 1} onChange={(e) => setPay('dependents', Number(e.target.value))}>
                        {Array.from({ length: 11 }, (_, i) => (
                          <option key={i} value={i + 1}>{i + 1}명</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      월 비과세 식대
                      <NumberField value={s.mealAllowance ?? 200_000} onChange={(v) => setPay('mealAllowance', v)} unit="원" />
                    </label>
                  </div>
                  <Switch on={s.severanceIncluded ?? false} onChange={(v) => setPay('severanceIncluded', v)} label="연봉에 퇴직금 포함" note="연봉을 13으로 나눠 계산해요" />
                </details>
              </div>
            )}
          </>
        ) : (
          <label>
            세후 월급
            <NumberField value={s.salary} onChange={(v) => set('salary', v)} unit="원" required />
          </label>
        )}
        <label>
          급여일
          <select value={s.payday} onChange={(e) => set('payday', Number(e.target.value))}>
            {Array.from({ length: 31 }, (_, i) => (
              <option key={i} value={i + 1}>매월 {i + 1}일</option>
            ))}
          </select>
        </label>
        <div className="row">
          <label>
            출근시간
            <TimeField value={s.workStart} onChange={(v) => set('workStart', v)} required />
          </label>
          <label>
            퇴근시간
            <TimeField value={s.workEnd} onChange={(v) => set('workEnd', v)} required />
          </label>
        </div>
        <div className="row">
          <label>
            점심 시작
            <TimeField value={s.lunchStart} onChange={(v) => set('lunchStart', v)} required />
          </label>
          <label>
            점심 끝
            <TimeField value={s.lunchEnd} onChange={(v) => set('lunchEnd', v)} required />
          </label>
        </div>
      </section>

      <section className="card form">
        <div className="card-label">선택</div>
        <label>
          햄스터 이름
          <input type="text" maxLength={10} value={s.hamsterName} onChange={(e) => set('hamsterName', e.target.value)} />
        </label>
        <label>
          한 달 근무일수
          <NumberField value={s.monthWorkDays} onChange={(v) => set('monthWorkDays', v)} unit="일" max={31} required />
        </label>
        <div className="switches">
          <Switch on={s.weekendWork} onChange={(v) => set('weekendWork', v)} label="주말에도 근무해요" />
          <Switch on={s.holidaysOff !== false} onChange={(v) => set('holidaysOff', v)} label="공휴일엔 쉬어요" note="설·추석·대체공휴일도 포함돼요" />
          {annual && <Switch on={s.showGross ?? false} onChange={(v) => set('showGross', v)} label="번 돈을 세전 금액으로 보기" />}
          <Switch on={s.notifications} onChange={(v) => set('notifications', v)} label="알림 받기" note="출근·이벤트·퇴근, 하루 최대 3번" />
          <Switch on={s.askLeftTime !== false} onChange={(v) => set('askLeftTime', v)} label="아침에 어제 퇴근 시각 보여 주기" note="야근했으면 바로 고칠 수 있어요" />
        </div>
        <div className="seg-label">야근하면 어떻게 계산할까요?</div>
        <div className="seg" role="radiogroup" aria-label="야근 수당 방식">
          <button type="button" role="radio" aria-checked={s.wageType !== 'inclusive'} className={s.wageType !== 'inclusive' ? 'on' : ''} onClick={() => set('wageType', 'overtime')}>
            수당 1.5배
          </button>
          <button type="button" role="radio" aria-checked={s.wageType === 'inclusive'} className={s.wageType === 'inclusive' ? 'on' : ''} onClick={() => set('wageType', 'inclusive')}>
            포괄임금제
          </button>
        </div>
        <p className="form-note">
          {s.wageType === 'inclusive'
            ? '야근 수당이 따로 없으니, 벌었어야 할 돈(시급×1.5)을 따로 쌓아 둘게요.'
            : '야근한 만큼 시급의 1.5배가 오늘 번 돈에 더해져요. 실제 급여와 다를 수 있어요.'}
        </p>
        {hourly > 0 && Number.isFinite(hourly) && (
          <p className="hourly-sum">
            <span>{annual ? (s.showGross ? '세전 ' : '세후 ') : ''}시급</span>
            <b>{formatWon(Math.round(hourly))}</b>
          </p>
        )}
      </section>

      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" className="btn primary big-btn">저장</button>

      {widgetAvailable && <WidgetCard />}

      <BackupCard />

      <section className="card cheer-card">
        <div className="card-label">📮 제보 · ☕ 응원</div>
        <p className="card-note">겪은 썰이나 어이없는 대화를 보내 주시면 각색해서 앱에 실어 드려요. 재밌게 쓰고 계시다면 개발자를 응원해 주세요!</p>
        <div className="chip-row">
          <button type="button" className="chip-btn" onClick={() => openSheet('report')}>
            📮 제보하기
          </button>
          <button type="button" className="chip-btn" onClick={() => openSheet('support')}>
            ☕ 응원하기
          </button>
        </div>
      </section>

      <footer className="app-info">
        <p>
          <span>모든 기록은 이 기기 안에만 저장되고</span> <span>어디로도 전송되지 않아요.</span>
          <br />
          <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer">
            개인정보처리방침
          </a>
          {' · '}
          <ContactLink />
        </p>
      </footer>

      {onReset && (
        <button
          type="button"
          className="btn ghost danger"
          onClick={() => confirm('모든 기록과 도감이 삭제돼요. 정말 초기화할까요?') && onReset()}
        >
          데이터 초기화
        </button>
      )}
    </form>
  );
}

/** 홈 화면 위젯 추가 (안드로이드 앱에서만 보인다) */
function WidgetCard() {
  const [msg, setMsg] = useState<string | null>(null);
  const add = async (size: 'wide' | 'small') => {
    const ok = await pinWidget(size);
    setMsg(
      ok
        ? '추가 창이 떴어요. 확인을 누르면 홈 화면에 놓여요.'
        : '이 폰에서는 바로 추가할 수 없어요. 홈 화면 빈 곳을 길게 눌러 "위젯"에서 월급 햄스터를 찾아 주세요.',
    );
  };
  return (
    <section className="card backup-card">
      <div className="card-label">홈 화면 위젯</div>
      <p className="card-note">앱을 열지 않아도 퇴근까지 남은 시간과 오늘 번 돈, 햄스터의 모습을 홈 화면에서 볼 수 있어요. 누르면 앱이 열려요.</p>
      <div className="backup-actions stack">
        <button type="button" className="btn" onClick={() => add('wide')}>
          ⏱️ 카운트다운 (가로 4칸)
        </button>
        <button type="button" className="btn" onClick={() => add('small')}>
          🐹 햄스터 친구 (정사각 2칸)
        </button>
      </div>
      {msg && (
        <p className="card-note" role="status">
          {msg}
        </p>
      )}
    </section>
  );
}

function BackupCard() {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const last = lastBackupAt();
  const pick = useRef<HTMLInputElement>(null);

  const save = async () => {
    try {
      if (await saveBackup()) setMsg({ ok: true, text: '백업 파일을 저장했어요. 파일은 안전한 곳(드라이브·iCloud)에 보관하세요.' });
    } catch {
      setMsg({ ok: false, text: '저장하지 못했어요. 브라우저가 파일 저장을 막았을 수 있어요.' });
    }
  };
  const load = async (f: File | undefined) => {
    if (!f) return;
    if (!confirm('지금 기록이 백업 파일 내용으로 바뀌어요. 계속할까요?')) return;
    try {
      await loadBackupFile(f);
      setMsg({ ok: true, text: '불러왔어요!' });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    }
    if (pick.current) pick.current.value = '';
  };

  return (
    <section className="card backup-card">
      <div className="card-label">백업</div>
      <p className="card-note">
        기록은 이 기기에만 있어서, 폰을 바꾸거나 브라우저 데이터를 지우면 사라져요. 파일로 저장해 두면 언제든 되살릴 수 있어요.
      </p>
      <p className="card-note"><b>{last ? `마지막 백업 ${new Date(last).toLocaleDateString('ko-KR')}` : '아직 백업한 적이 없어요'}</b></p>
      <div className="backup-actions">
        <button type="button" className="btn" onClick={save}>
          📤 저장하기
        </button>
        <button type="button" className="btn" onClick={() => pick.current?.click()}>
          📥 불러오기
        </button>
        <input ref={pick} type="file" accept="application/json,.json" hidden onChange={(e) => load(e.target.files?.[0])} />
      </div>
      {msg && (
        <p className={msg.ok ? 'card-note' : 'error'} role={msg.ok ? 'status' : 'alert'}>
          {msg.text}
        </p>
      )}
    </section>
  );
}
