'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './hero-intro.css';

const POOL = 'SECBPUT';

function makeRolls(mark: HTMLElement) {
  const rolls: HTMLSpanElement[] = [];
  const addWord = (word: string) => {
    for (const letter of word) {
      const ch = document.createElement('span'); ch.className = 'ch';
      const roll = document.createElement('span'); roll.className = 'roll';
      const fillers: string[] = [];
      while (fillers.length < 3) {
        const candidate = POOL[Math.floor(Math.random() * POOL.length)];
        if (candidate !== letter && candidate !== fillers[fillers.length - 1]) fillers.push(candidate);
      }
      ['', ...fillers, letter].forEach((item) => { const span = document.createElement('span'); span.textContent = item; roll.append(span); });
      ch.append(roll); mark.append(ch); rolls.push(roll);
    }
  };
  addWord('SECE');
  const gap = document.createElement('span'); gap.className = 'mark-gap'; mark.append(gap);
  addWord('BPUT');
  const probe = document.createElement('span'); probe.className = 'mark-probe'; mark.append(probe);
  mark.querySelectorAll<HTMLElement>('.ch').forEach((ch, index) => {
    const letter = index < 4 ? 'SECE'[index] : 'BPUT'[index - 4];
    probe.textContent = letter;
    ch.style.width = `${probe.getBoundingClientRect().width}px`;
  });
  probe.remove(); return rolls;
}

export function HeroIntro({ children }: { children: ReactNode }) {
  const curtainRef = useRef<HTMLElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const curtain = curtainRef.current!, mark = markRef.current!;
    const html = document.documentElement;
    const rolls = makeRolls(mark);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const ctx = gsap.context(() => {}, curtain);
    let running = false;
    let introTween: gsap.core.Tween | undefined;
    let holdTimer = 0;

    const finish = (recordSession = true) => {
      introTween?.kill();
      window.clearTimeout(holdTimer);
      curtain.style.display = 'none';
      html.classList.remove('lock');
      html.style.removeProperty('overflow');
      (window as Window & { __lenis?: { start: () => void } }).__lenis?.start();
      ScrollTrigger.refresh();
      if (recordSession) sessionStorage.setItem('sece-hero-intro-played', 'true');
      running = false;
      window.dispatchEvent(new Event('sece:intro-finished'));
    };

    const start = () => {
      if (running) return;
      if (sessionStorage.getItem('sece-hero-intro-played') === 'true') { finish(false); return; }
      running = true;
      if (reduced.matches) { finish(); return; }
      curtain.style.display = '';
      curtain.style.position = 'fixed';
      curtain.style.inset = '0 0 auto';
      curtain.style.height = `${innerHeight}px`;
      curtain.style.transform = 'translateY(0)';
      html.classList.add('lock');
      html.style.overflow = 'hidden';
      (window as Window & { __lenis?: { stop: () => void } }).__lenis?.stop();
      gsap.set(mark, { clearProps: 'all', autoAlpha: 1, xPercent: -50, yPercent: -50 });
      gsap.set(rolls, { yPercent: 0 });
      introTween = gsap.to(rolls, {
        yPercent: -80,
        duration: 1.3,
        ease: 'power4.inOut',
        stagger: .09,
        onComplete: () => {
          holdTimer = window.setTimeout(() => {
            const exit = gsap.timeline({ onComplete: finish });
            exit.to(curtain, { y: -(window.innerHeight + 40), duration: 1, ease: 'back.in(1.5)' }, 0)
              .to(mark, { autoAlpha: 0, filter: 'blur(10px)', yPercent: -25, duration: .5, ease: 'power2.in' }, .35);
          }, 380);
        },
      });
    };

    if (sessionStorage.getItem('sece-hero-intro-played') === 'true') finish();
    else if (document.fonts?.ready) void Promise.race([document.fonts.ready, new Promise<void>((resolve) => window.setTimeout(resolve, 1200))]).then(start);
    else start();
    const onMotionChange = () => { if (reduced.matches && running) finish(); };
    reduced.addEventListener('change', onMotionChange);
    return () => {
      introTween?.kill(); window.clearTimeout(holdTimer); reduced.removeEventListener('change', onMotionChange);
      ctx.revert(); curtain.style.display = ''; html.classList.remove('lock'); html.style.removeProperty('overflow');
    };
  }, []);
  return <><header id="curtain" ref={curtainRef} aria-label="SECE BPUT introduction" data-state="pending"><div id="mark" ref={markRef}/></header><div className="hero-intro-content">{children}</div><noscript><style>{'#curtain{display:none!important}'}</style></noscript></>;
}
