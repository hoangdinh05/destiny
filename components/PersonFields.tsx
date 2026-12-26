'use client';
import { useId } from 'react';
import { lunarToSolar } from '@/lib/menhly/core/lunar';
import { hourLabel } from './Sky';

export interface Person { name: string; gender: string; dob: string; calendar: 'solar' | 'lunar'; leapMonth: boolean; birthTime: string; place: string; face: Record<string, string> }
export const EMPTY: Person = { name: '', gender: '', dob: '', calendar: 'solar', leapMonth: false, birthTime: '', place: '', face: {} };
export interface Trait { key: string; label: string; group: string; options: [string, string][] }

/** Ba ô ngày, tháng, năm: ô ngày của trình duyệt không nhập được những ngày chỉ có ở âm lịch, như 30 tháng 2. */
function LunarDob({ value: v, set, id }: { value: Person; set: (patch: Partial<Person>) => void; id: string }) {
  const [y = '', m = '', d = ''] = v.dob.split('-'), n = { year: +y, month: +m, day: +d }, ready = /^\d{4}$/.test(y) && n.month > 0 && n.day > 0;
  const hasLeap = /^\d{4}$/.test(y) && n.month > 0 && lunarToSolar({ ...n, day: 1, leap: true }) !== null, leap = hasLeap && v.leapMonth;
  const solar = ready ? lunarToSolar({ ...n, leap }) : null;
  const put = (yy: string, mm: string, dd: string) => set({ dob: yy || mm || dd ? [yy, mm, dd].join('-') : '', leapMonth: false });
  const pick = (count: number, word: string) => <><option value="">{word}</option>{Array.from({ length: count }, (_, i) => <option key={i} value={String(i + 1).padStart(2, '0')}>{i + 1}</option>)}</>;
  return (
    <>
      <div className="ymd">
        <select aria-label="Ngày âm lịch" required value={d} onChange={e => set({ dob: [y, m, e.target.value].join('-') })} aria-describedby={`${id}lunar`}>{pick(30, 'Ngày')}</select>
        <select aria-label="Tháng âm lịch" required value={m} onChange={e => put(y, e.target.value, d)}>{pick(12, 'Tháng')}</select>
        <input aria-label="Năm âm lịch" required inputMode="numeric" pattern="(19|20)[0-9]{2}|2100" maxLength={4} placeholder="Năm" title="Năm gồm 4 chữ số, từ 1900 đến 2100" value={y} onChange={e => put(e.target.value.replace(/\D/g, ''), m, d)} autoComplete="off" />
      </div>
      {hasLeap && <label className="check"><input type="checkbox" checked={v.leapMonth} onChange={e => set({ leapMonth: e.target.checked })} />Sinh vào tháng {n.month} nhuận</label>}
      <small id={`${id}lunar`} aria-live="polite">{!ready ? 'Ghi ngày như trên tờ lịch.' : solar ? `Tức ngày ${solar.day}/${solar.month}/${solar.year} dương lịch.` : `Tháng ${n.month}${leap ? ' nhuận' : ''} năm ${y} không có ngày ${n.day}.`}</small>
    </>
  );
}

export function PersonFields({ value: v, onChange, places, traits, legend }: { value: Person; onChange: (p: Person) => void; places: string[]; traits?: Trait[]; legend: string }) {
  const id = useId(), set = (patch: Partial<Person>) => onChange({ ...v, ...patch });
  const input = (key: 'name' | 'birthTime' | 'place', label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, hint?: string) => (
    <div className="field">
      <label htmlFor={id + key}>{label}</label>
      <input id={id + key} value={v[key]} onChange={e => set({ [key]: e.target.value })} aria-describedby={hint ? `${id}${key}h` : undefined} autoComplete="off" {...props} />
      {hint && <small id={`${id}${key}h`}>{hint}</small>}
    </div>
  );
  return (
    <fieldset className="person">
      <legend>{legend}</legend>
      <div className="grid">
        <div className="wide">{input('name', 'Họ và tên khai sinh', { required: true, maxLength: 80 }, 'Viết đủ họ tên, có dấu, vì Thần số tính theo chữ cái.')}</div>
        <fieldset className="field dob"><legend>Ngày sinh</legend>
          <div className="seg">{([['solar', 'Dương lịch'], ['lunar', 'Âm lịch']] as const).map(([code, label]) => <label key={code}><input type="radio" name={`${id}calendar`} checked={v.calendar === code} onChange={() => set({ calendar: code, dob: '', leapMonth: false })} />{label}</label>)}</div>
          {v.calendar === 'lunar' ? <LunarDob value={v} set={set} id={id} />
            : <input type="date" aria-label="Ngày sinh dương lịch" required min="1900-01-01" max="2100-12-31" value={v.dob} onChange={e => set({ dob: e.target.value })} autoComplete="off" />}
        </fieldset>
        <fieldset className="field"><legend>Giới tính</legend><div className="seg">{[['nam', 'Nam'], ['nu', 'Nữ']].map(([code, label]) => <label key={code}><input type="radio" name={`${id}gender`} required checked={v.gender === code} onChange={() => set({ gender: code })} />{label}</label>)}</div></fieldset>
        {input('birthTime', 'Giờ sinh', { type: 'time' }, hourLabel(v.birthTime) ?? 'Để trống nếu không biết.')}
        {input('place', 'Nơi sinh', { list: `${id}places`, maxLength: 80 }, 'Chọn tỉnh trong danh sách. Trang tính theo giờ Việt Nam.')}
        <datalist id={`${id}places`}>{places.map(p => <option key={p} value={p} />)}</datalist>
      </div>
      {traits && <details><summary>Mô tả khuôn mặt và bàn tay (không bắt buộc)</summary>
        <div className="grid">{traits.map(t => (
          <div className="field" key={t.key}><label htmlFor={id + t.key}>{t.label}</label><select id={id + t.key} value={v.face[t.key] ?? ''} onChange={e => set({ face: { ...v.face, [t.key]: e.target.value } })}><option value="">Không rõ</option>{t.options.map(([c, l]) => <option key={c} value={c}>{l}</option>)}</select></div>
        ))}</div>
      </details>}
    </fieldset>
  );
}
