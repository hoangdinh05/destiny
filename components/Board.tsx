'use client';
import { useState } from 'react';
import { BRANCHES } from '@/lib/menhly/core/canchi';
import type { ChartView } from '@/lib/menhly/view';

/* Bàn 12 chi xếp như lá số giấy: Tỵ ở góc trên bên trái, đi theo chiều kim đồng hồ. Màu ô theo hành của chi. */
const ELEMENT = ['thuy', 'tho', 'moc', 'moc', 'tho', 'hoa', 'hoa', 'tho', 'kim', 'kim', 'tho', 'thuy'];
const cell = (branch: number) => `cell c${branch} ${ELEMENT[branch]}`;
const ORDER = [5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4];

/* Điểm trên viền ô giữa, nơi đường tam hợp và xung chiếu chạm tới từng cung. */
const ANCHOR = [[75, 100], [25, 100], [0, 100], [0, 75], [0, 25], [0, 0], [25, 0], [75, 0], [100, 0], [100, 25], [100, 75], [100, 100]];

/** Lá số 12 cung bấm được. Chọn một cung thì ba cung cùng xét (tam hợp và xung chiếu) cũng được viền. */
export function PalaceBoard({ chart }: { chart: ChartView }) {
  const [at, setAt] = useState(0), p = chart.palaces[at], linked = [4, 6, 8].map(n => (p.branch + n) % 12);
  const nameAt = (b: number) => chart.palaces.find(x => x.branch === b)!.name;
  return (
    <section className="chart" aria-labelledby="chart-title">
      <div className="chart-head"><h2 id="chart-title">Lá số Tử Vi</h2><p>Bấm vào một cung để đọc.</p></div>
      <div className="board palaces">
        {ORDER.map(b => {
          const i = chart.palaces.findIndex(x => x.branch === b), x = chart.palaces[i];
          return (
            <button type="button" key={b} aria-pressed={i === at} className={`${cell(b)}${i === at ? ' on' : linked.includes(b) ? ' linked' : ''}`} onClick={() => setAt(i)}>
              <b>{x.name}</b>
              <span className="stars">{x.major.length ? x.major.map(s => <span key={s.name}>{s.name}{s.hoa && <i> {s.hoa}</i>}</span>) : <span className="none">Không chính tinh</span>}</span>
              <span className="foot-line"><span>{BRANCHES[b]}</span>{x.isBody && <em>Thân cư</em>}{x.current && <em>đang đi</em>}<span>{x.ages}</span></span>
            </button>
          );
        })}
        <div className="mid">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={`M${ANCHOR[p.branch]}L${ANCHOR[linked[0]]}L${ANCHOR[linked[2]]}Z`} /><path className="facing" d={`M${ANCHOR[p.branch]}L${ANCHOR[linked[1]]}`} /></svg>
          <p className="big">{chart.yearName}</p><p>{chart.cuc}</p><p className="more">Mệnh chủ {chart.lifeRuler}<br />Thân chủ {chart.bodyRuler}<br />Thân cư {chart.bodyIn}</p></div>
      </div>
      <div className="palace" aria-live="polite">
        <h3>{p.name}</h3>
        <p className="about">{p.about.charAt(0).toUpperCase() + p.about.slice(1)}. {p.current ? 'Đại hạn đang đi qua cung này' : 'Đại hạn đi qua'} lúc {p.ages} tuổi mụ ({p.years}).</p>
        <p>{p.reading}</p>
        <dl>
          <dt>Chính tinh</dt><dd>{p.major.length ? p.major.map(s => `${s.name}${s.bright ? ` (${s.bright})` : ''}${s.hoa ? ` Hóa ${s.hoa}` : ''}`).join(', ') : `Không có${p.borrowed ? `, mượn ${p.borrowed.join(', ')} ở cung đối diện` : ''}`}</dd>
          <dt>Phụ tinh</dt><dd>{p.minor.join(', ') || 'Không có'}</dd>
          <dt>Sao nhỏ</dt><dd>{p.others.join(', ')}</dd>
          <dt>Xem cùng</dt><dd>{linked.map(nameAt).join(', ')}</dd>
        </dl>
      </div>
    </section>
  );
}
