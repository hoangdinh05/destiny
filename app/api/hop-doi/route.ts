import { computeCompat } from '@/lib/menhly/compat';
import { computeMenhly } from '@/lib/menhly/engine';
import { limitCompute, takeCharts } from '@/lib/menhly/limit';
import { present } from '@/lib/menhly/present';
import { buildCompatReport } from '@/lib/menhly/report/compat';
import { toDocx } from '@/lib/menhly/report/render';
import { handle, parsePerson, readBody, wordResponse } from '@/lib/menhly/request';

export const runtime = 'nodejs';
export const POST = handle(async req => {
  limitCompute(req);
  const body = await readBody(req), a = computeMenhly(parsePerson(body.a)), b = computeMenhly(parsePerson(body.b)), quota = takeCharts(req, [a.input, b.input]), c = computeCompat(a, b), report = buildCompatReport(c);
  return quota.stamp(body.format === 'docx' ? wordResponse(await toDocx(report), report.fileName) : Response.json({ ...present(report, [a, b]), percent: c.percent, low: c.low, high: c.high, label: c.label, left: quota.left }));
});
