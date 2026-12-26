export async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await request(url, body);
  return res.json() as Promise<T>;
}
async function request(url: string, body: unknown): Promise<Response> {
  let res: Response;
  try { res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); } catch { throw new Error('Không kết nối được tới máy chủ. Kiểm tra mạng rồi thử lại.'); }
  if (!res.ok) throw new Error(((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? `Máy chủ báo lỗi ${res.status}.`);
  return res;
}
export async function download(url: string, body: Record<string, unknown>, fileName: string) {
  const blob = await (await request(url, { ...body, format: 'docx' })).blob(), href = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = href; a.download = `${fileName}.docx`; a.click();
  setTimeout(() => URL.revokeObjectURL(href), 10_000);
}
