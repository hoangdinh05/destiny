import { Reading } from '@/components/Reading';
import { aiConfig } from '@/lib/menhly/ai';
import { PLACE_NAMES } from '@/lib/menhly/core/input';
import { todayInVietnam } from '@/lib/menhly/sky';
import { FACE_TRAITS } from '@/lib/menhly/systems/nhantuong';

export const dynamic = 'force-dynamic';
export default function Page() {
  return (
    <Reading today={todayInVietnam()} places={PLACE_NAMES} hasAi={aiConfig() !== null} traits={FACE_TRAITS.map(t => ({ key: t.key, label: t.label, group: t.group, options: t.options.map(o => [o[0], o[1]] as [string, string]) }))} />
  );
}
