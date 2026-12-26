import type { Metadata } from 'next';
import { Couple } from '@/components/Couple';
import { PLACE_NAMES } from '@/lib/menhly/core/input';
import { todayInVietnam } from '@/lib/menhly/sky';

export const metadata: Metadata = { title: 'Hợp đôi' };
export const dynamic = 'force-dynamic';
export default function Page() {
  return (
    <Couple today={todayInVietnam()} places={PLACE_NAMES} />
  );
}
