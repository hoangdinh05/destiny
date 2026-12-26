'use client';
import { useId } from 'react';

export interface Person { name: string; gender: string; dob: string; birthTime: string; place: string; lat: string; lon: string; tz: string; tuviSchool: string; trueSolarTime: boolean; asOf: string; face: Record<string, string> }
export const EMPTY: Person = { name: '', gender: '', dob: '', birthTime: '', place: '', lat: '', lon: '', tz: '', tuviSchool: 'viet', trueSolarTime: false, asOf: '', face: {} };
export interface Trait { key: string; label: string; group: string; options: [string, string][] }

export function PersonFields({ value: v, onChange, places, traits, legend }: { value: Person; onChange: (p: Person) => void; places: string[]; traits?: Trait[]; legend: string }) {
  const id = useId(), set = (patch: Partial<Person>) => onChange({ ...v, ...patch });
  const input = (key: 'name' | 'dob' | 'birthTime' | 'place' | 'lat' | 'lon' | 'tz' | 'asOf', label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, hint?: string) => (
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
        {input('dob', 'Ngày sinh dương lịch', { type: 'date', required: true, min: '1900-01-01', max: '2100-12-31' })}
        <fieldset className="field radio"><legend>Giới tính</legend>{[['nam', 'Nam'], ['nu', 'Nữ']].map(([code, label]) => <label key={code}><input type="radio" name={`${id}gender`} required checked={v.gender === code} onChange={() => set({ gender: code })} />{label}</label>)}</fieldset>
        {input('birthTime', 'Giờ sinh', { type: 'time' }, 'Để trống nếu không biết.')}
        {input('place', 'Nơi sinh', { list: `${id}places`, maxLength: 80 }, 'Chọn tỉnh trong danh sách.')}
        <datalist id={`${id}places`}>{places.map(p => <option key={p} value={p} />)}</datalist>
      </div>
      <details><summary>Tùy chọn tính toán</summary>
        <div className="grid">
          <div className="field"><label htmlFor={`${id}school`}>Phái Tử Vi</label><select id={`${id}school`} value={v.tuviSchool} onChange={e => set({ tuviSchool: e.target.value })}><option value="viet">Việt Nam</option><option value="nghe">Nghê Hải Hạ</option></select></div>
          {input('tz', 'Múi giờ lúc sinh', { type: 'number', step: 0.5, min: -12, max: 14, placeholder: '7' })}
          {input('lat', 'Vĩ độ', { type: 'number', step: 'any', min: -90, max: 90 }, 'Dùng khi nơi sinh không có trong danh sách.')}
          {input('lon', 'Kinh độ', { type: 'number', step: 'any', min: -180, max: 180 })}
          {input('asOf', 'Xem tính từ ngày', { type: 'date' }, 'Bỏ trống là hôm nay.')}
          <label className="check"><input type="checkbox" checked={v.trueSolarTime} onChange={e => set({ trueSolarTime: e.target.checked })} />Lập giờ theo mặt trời thật</label>
        </div>
      </details>
      {traits && <details><summary>Mô tả khuôn mặt và bàn tay (không bắt buộc)</summary>
        <div className="grid">{traits.map(t => (
          <div className="field" key={t.key}><label htmlFor={id + t.key}>{t.label}</label><select id={id + t.key} value={v.face[t.key] ?? ''} onChange={e => set({ face: { ...v.face, [t.key]: e.target.value } })}><option value="">Không rõ</option>{t.options.map(([c, l]) => <option key={c} value={c}>{l}</option>)}</select></div>
        ))}</div>
      </details>}
    </fieldset>
  );
}
