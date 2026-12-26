import { computeMenhly } from '@/lib/menhly/engine';
import { limitCompute, takeCharts } from '@/lib/menhly/limit';
import { present } from '@/lib/menhly/present';
import { buildReport } from '@/lib/menhly/report';
import { toDocx } from '@/lib/menhly/report/render';
import { handle, parseAi, parsePerson, readBody, wordResponse } from '@/lib/menhly/request';

export const runtime = 'nodejs';
export const POST = handle(async req => {
  limitCompute(req);
  const body = await readBody(req), result = computeMenhly(parsePerson(body.person)), quota = takeCharts(req, [result.input]), report = buildReport(result, parseAi(body.ai));
  return quota.stamp(body.format === 'docx' ? wordResponse(await toDocx(report), report.fileName) : Response.json({ ...present(report, [result]), left: quota.left }));
});
