'use client';
import { useEffect, type RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
export function useLegacyMotion(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const context = gsap.context(() => {
        gsap.fromTo('.ece-hero-art', { opacity: 0, y: 20, scale: 1.025 }, { opacity: 1, y: 0, scale: 1, duration: 1.05, ease: 'power3.out', clearProps: 'transform,opacity' });
        gsap.from('[data-entrance]', { y: 24, opacity: 0, duration: .75, stagger: .09, ease: 'power3.out', clearProps: 'transform,opacity' });
        gsap.from('.group-hero', { clipPath: 'inset(8% 5% 8% 5% round 40px)', scale: .97, duration: 1.1, ease: 'power3.out', clearProps: 'transform,clipPath' });
        gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach(el => gsap.from(el, { y: 25, opacity: 0, duration: .65, scrollTrigger: { trigger: el, start: 'top 94%', once: true } }));
      }, root);
      return () => context.revert();
    });
    // Refresh after geometry settles; never move the reader or refresh per frame.
    let disposed = false;
    let refreshTimer: ReturnType<typeof setTimeout>;
    const refresh = () => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => { if (!disposed) ScrollTrigger.refresh(); }, 180);
    };
    const viewport = window.visualViewport;
    window.addEventListener('resize', refresh, { passive: true });
    document.addEventListener('fullscreenchange', refresh);
    viewport?.addEventListener('resize', refresh, { passive: true });
    root.current?.addEventListener('load', refresh, true);
    let previous = '';
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect;
      const size = `${Math.round(width)}:${Math.round(height)}`;
      if (previous !== size) { previous = size; refresh(); }
    });
    const element = root.current;
    if (element) observer?.observe(element);
    void document.fonts.ready.then(() => { if (!disposed) refresh(); });
    return () => {
      disposed = true; clearTimeout(refreshTimer); observer?.disconnect();
      window.removeEventListener('resize', refresh);
      document.removeEventListener('fullscreenchange', refresh);
      viewport?.removeEventListener('resize', refresh);
      element?.removeEventListener('load', refresh, true);
      media.revert();
    };
  }, [root]);
}
