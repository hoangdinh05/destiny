'use client';
import { useState } from 'react';
import { post } from './api';
import type { Person } from './PersonFields';

interface Message { role: 'user' | 'assistant'; content: string }
const IDEAS = ['Ba năm tới mình nên ưu tiên việc gì?', 'Mình hợp kiểu công việc nào?', 'Trong tình cảm mình hay vướng ở đâu?'];
export function Ask({ person, hasAi }: { person: Person; hasAi: boolean }) {
  const [log, setLog] = useState<Message[]>([]), [question, setQuestion] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('');
  async function send(q: string) {
    if (!q.trim() || busy) return;
    setBusy(true); setError('');
    try { const r = await post<{ answer: string }>('/api/hoi-dap', { person, question: q, history: log.slice(-8) }); setLog(l => [...l, { role: 'user', content: q }, { role: 'assistant', content: r.answer }]); setQuestion(''); } catch (e) { setError((e as Error).message); setQuestion(q); }
    setBusy(false);
  }
  return (
    <section className="ask" aria-labelledby="ask-title">
      <h2 id="ask-title">Hỏi thêm về lá số này</h2>
      {!hasAi ? <p>Trang này chưa bật phần hỏi đáp. Báo cáo ở trên vẫn đầy đủ.</p> : <>
        <p>Câu trả lời chỉ dựa trên báo cáo ở trên. Câu hỏi và nội dung lá số (không có họ tên, ngày giờ và nơi sinh) được gửi tới một dịch vụ AI bên ngoài. Dịch vụ này có thể dùng nội dung đó để cải thiện sản phẩm của họ, nên đừng viết tên người thật, số điện thoại hay chuyện quá riêng tư.</p>
        <div className="log" aria-live="polite">{log.map((m, i) => <div key={i} className={`msg ${m.role}`}>{m.content.replace(/\*\*/g, '')}</div>)}{busy && <p>Đang đọc lá số để trả lời…</p>}</div>
        {!log.length && <div className="ideas">{IDEAS.map(q => <button type="button" className="quiet" key={q} disabled={busy} onClick={() => send(q)}>{q}</button>)}</div>}
        <form onSubmit={e => { e.preventDefault(); void send(question); }}><label htmlFor="ask-input">Câu hỏi của bạn</label><textarea id="ask-input" rows={3} maxLength={1000} value={question} onChange={e => setQuestion(e.target.value)} /><button disabled={busy || !question.trim()}>Gửi câu hỏi</button></form>
        {error && <p className="error" role="alert">{error}</p>}
      </>}
    </section>
  );
}
