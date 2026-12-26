import { AiError, NO_KEY, aiConfig, writeSections } from '@/lib/menhly/ai';
import { computeMenhly } from '@/lib/menhly/engine';
import { limitAi, takeCharts } from '@/lib/menhly/limit';
import { handle, parsePerson, readBody } from '@/lib/menhly/request';

export const runtime = 'nodejs';
export const maxDuration = 180;
export const POST = handle(async req => {
  if (!aiConfig()) throw new AiError(NO_KEY);
  const result = computeMenhly(parsePerson((await readBody(req)).person));
  const quota = takeCharts(req, [result.input], 3);
  limitAi(req, 3);
  const { sections, errors } = await writeSections(result);
  if (!Object.keys(sections).length) throw new AiError(errors[0]);
  return quota.stamp(Response.json({ sections, errors }));
});
