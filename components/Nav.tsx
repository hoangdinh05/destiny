'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Nav() {
  const path = usePathname();
  return <nav aria-label="Chính">{[['/', 'Lá số'], ['/hop-doi', 'Hợp đôi']].map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{label}</Link>)}</nav>;
}
