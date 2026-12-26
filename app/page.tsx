import { cookies } from 'next/headers';
import { Reading } from '@/components/Reading';
import { aiConfig } from '@/lib/menhly/ai';
import { PLACE_NAMES } from '@/lib/menhly/core/input';
import { LIMIT_COOKIE, chartsLeft } from '@/lib/menhly/limit';
import { todayInVietnam } from '@/lib/menhly/sky';
import { FACE_TRAITS } from '@/lib/menhly/systems/nhantuong';

export const dynamic = 'force-dynamic';
export default async function Page() {
  const left = chartsLeft((await cookies()).get(LIMIT_COOKIE)?.value);
  return (
    <Reading left={left} today={todayInVietnam()} places={PLACE_NAMES} hasAi={aiConfig() !== null} traits={FACE_TRAITS.map(t => ({ key: t.key, label: t.label, group: t.group, options: t.options.map(o => [o[0], o[1]] as [string, string]) }))} />
  );
}
