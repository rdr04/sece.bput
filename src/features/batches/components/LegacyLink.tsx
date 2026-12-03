'use client';
import Link from 'next/link';
import { useEffect, useRef, type ReactNode, type MouseEvent } from 'react';
import { gsap } from 'gsap';
/** Next owns navigation and scroll restoration; feedback never gates routing. */
export function LegacyLink({ href, children, className, sharedName }: { href: string; children: ReactNode; className?: string; sharedName?: string }) {
  const tween = useRef<gsap.core.Tween | null>(null);
  useEffect(() => () => { tween.current?.kill(); }, []);
  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (/^\/batches\/\d{4}\//.test(href)) { try { sessionStorage.setItem('sece-legacy-directory', JSON.stringify({ path: location.pathname + location.search, scroll: scrollY, target: href })); } catch {} }
    const el = event.currentTarget;
    tween.current?.kill();
    tween.current = gsap.fromTo(el, { scale: .97 }, { scale: 1, duration: .12, clearProps: 'transform', overwrite: true });
  }
  return <Link href={href} onClick={navigate} className={className} data-shared-link={sharedName}>{children}</Link>;
}
