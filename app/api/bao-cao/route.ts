import { computeMenhly } from '@/lib/menhly/engine';
import { limitCompute } from '@/lib/menhly/limit';
import { present } from '@/lib/menhly/present';
import { buildReport } from '@/lib/menhly/report';
import { toDocx } from '@/lib/menhly/report/render';
import { handle, parseAi, parsePerson, readBody, wordResponse } from '@/lib/menhly/request';

export const runtime = 'nodejs';
export const POST = handle(async req => {
  limitCompute(req);
  const body = await readBody(req), result = computeMenhly(parsePerson(body.person)), report = buildReport(result, parseAi(body.ai));
  return body.format === 'docx' ? wordResponse(await toDocx(report), report.fileName) : Response.json(present(report, [result]));
});
