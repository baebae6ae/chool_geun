/** 입력칸: 어느 폰에서든 칸 밖으로 삐져나오지 않게 테두리는 바깥 상자가 그린다 (tabs.css) */
import type { ReactNode } from 'react';

/** 시각. 아이폰은 시간 입력칸의 폭을 제멋대로 정해서, 상자 안에 가둔다 */
export function TimeField({ value, onChange, required }: { value: string; onChange: (v: string) => void; required?: boolean }) {
  return (
    <span className="field-box time">
      <input type="time" value={value} onChange={(e) => onChange(e.target.value)} required={required} />
    </span>
  );
}

/** 숫자. 쉼표를 찍어 보여 주고 뒤에 단위를 붙인다 */
export function NumberField({ value, onChange, unit, max = 9_999_999_999, required }: { value: number; onChange: (v: number) => void; unit: string; max?: number; required?: boolean }) {
  return (
    <span className="field-box">
      <input
        type="text"
        inputMode="numeric"
        value={value ? Math.round(value).toLocaleString('ko-KR') : ''}
        placeholder="0"
        onChange={(e) => onChange(Math.min(max, Number(e.target.value.replace(/\D/g, '')) || 0))}
        required={required}
      />
      <em aria-hidden>{unit}</em>
    </span>
  );
}

/** 켜고 끄는 한 줄: 왼쪽에 글자, 오른쪽에 스위치 */
export function Switch({ on, onChange, label, note }: { on: boolean; onChange: (v: boolean) => void; label: string; note?: ReactNode }) {
  return (
    <label className="switch-row">
      <span>
        {label}
        {note && <small>{note}</small>}
      </span>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}
