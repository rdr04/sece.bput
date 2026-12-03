'use client';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { programmeDuration } from '../services/model';
import type { PublicPortfolio } from '../types';
export function JourneyTimeline({ student }: { student: PublicPortfolio }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger); const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.fromTo('.progress-line', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 70%', end: 'bottom 70%', scrub: .5 } });
        gsap.utils.toArray<HTMLElement>('.milestone').forEach(el => {
          ScrollTrigger.create({ trigger: el, start: 'top 70%', end: 'max', toggleClass: 'is-active' });
          gsap.from(el, { opacity: .25, y: 20, scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 65%', scrub: .5 } });
        });
      }, ref); return () => ctx.revert();
    }); return () => media.revert();
  }, []);
  return <div ref={ref} className="timeline"><div className="progress-line" aria-hidden />{Array.from({ length: programmeDuration(student.programme) }, (_, i) => { const m = student.milestones.find(m => m.year === student.year + i); return <article key={i} className="milestone"><div><div className="eyebrow muted">{student.year + i} / YEAR {i + 1}</div><h3>{m?.title || 'A chapter in the making.'}</h3><p>{m?.description || 'No milestone published yet.'}</p></div><span className="milestone-year" aria-hidden>{String(i + 1).padStart(2, '0')}</span></article>; })}</div>;
}
