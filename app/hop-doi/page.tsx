import { cookies } from 'next/headers';
import type { Metadata } from 'next';
import { Couple } from '@/components/Couple';
import { PLACE_NAMES } from '@/lib/menhly/core/input';
import { LIMIT_COOKIE, chartsLeft } from '@/lib/menhly/limit';
import { todayInVietnam } from '@/lib/menhly/sky';

export const metadata: Metadata = { title: 'Hợp đôi' };
export const dynamic = 'force-dynamic';
export default async function Page() {
  const left = chartsLeft((await cookies()).get(LIMIT_COOKIE)?.value);
  return (
    <Couple left={left} today={todayInVietnam()} places={PLACE_NAMES} />
  );
}
