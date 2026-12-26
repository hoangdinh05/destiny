import { AiError, NO_KEY, aiConfig, answer, type ChatMessage } from '@/lib/menhly/ai';
import { InputError } from '@/lib/menhly/core/types';
import { computeMenhly } from '@/lib/menhly/engine';
import { limitAi, takeCharts } from '@/lib/menhly/limit';
import { asObject, handle, parsePerson, readBody, text } from '@/lib/menhly/request';

export const runtime = 'nodejs';
export const maxDuration = 130;
export const POST = handle(async req => {
  if (!aiConfig()) throw new AiError(NO_KEY);
  const body = await readBody(req), question = text(body.question, 1000);
  if (!question) throw new InputError('Hãy nhập câu hỏi');
  const history: ChatMessage[] = (Array.isArray(body.history) ? body.history : []).slice(-8).map(asObject).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: text(m.content, 6000) }));
  const result = computeMenhly(parsePerson(body.person));
  const quota = takeCharts(req, [result.input], 1);
  limitAi(req, 1);
  return quota.stamp(Response.json({ answer: await answer(result, question, history) }));
});
