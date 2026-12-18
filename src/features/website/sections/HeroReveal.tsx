'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** The hero stays at natural size: only its mask unfolds. Scroll transforms have their own layer. */
export function HeroReveal({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const shell = root.current!;
    const html = document.documentElement;
    const frame = shell.querySelector<HTMLElement>('.hero-frame')!;
    const content = shell.querySelector<HTMLElement>('.hero-content')!;
    const brand = shell.querySelector<HTMLElement>('.hero-identity')!;
    const logo = brand.querySelector('img');
    const text = brand.querySelector<HTMLElement>('.hero-identity-text')!;
    const chars = text.querySelectorAll('span');
    const outline = shell.querySelector<SVGRectElement>('.hero-frame-outline rect')!;
    const nav = document.querySelector<HTMLElement>('.navbar-anchor');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let finished = false;
    let introFinished = false;
    let introWaitTimer: number | undefined;
    let fallbackTimer: number | undefined;
    let timeline: gsap.core.Timeline | undefined;
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {}, shell);
    const media = gsap.matchMedia();
    const finish = () => {
      if (finished) return;
      finished = true;
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
      const boot = window as Window & { __seceOpeningFallback?: number };
      if (boot.__seceOpeningFallback !== undefined) window.clearTimeout(boot.__seceOpeningFallback);
      delete boot.__seceOpeningFallback;
      timeline?.progress(1).kill();
      html.dataset.seceOpening = 'done';
      frame.style.removeProperty('will-change');
      shell.inert = false;
      if (nav) nav.inert = false;
      performance.mark('sece:hero-ready');
    };
    const afterIntro = () => {
      introFinished = true;
      if (introWaitTimer !== undefined) window.clearTimeout(introWaitTimer);
      if (timeline && html.dataset.seceOpening === 'intro-wait') {
        html.dataset.seceOpening = 'pending';
        timeline.play(0);
      }
    };
    const introAlreadyPlayed = sessionStorage.getItem('sece-hero-intro-played') === 'true';
    if (introAlreadyPlayed) introFinished = true;
    else {
      html.dataset.seceOpening = 'intro-wait';
      introWaitTimer = window.setTimeout(afterIntro, 7000);
      window.addEventListener('sece:intro-finished', afterIntro, { once: true });
    }
    // No global input/Lenis lock. An early scroll or keyboard navigation settles the reveal.
    const settleOnKey = (event: KeyboardEvent) => {
      if (['Tab', 'ArrowDown', 'PageDown', 'End', ' '].includes(event.key)) finish();
    };
    const preference = () => { if (reduced.matches) finish(); };
    const skip = reduced.matches || scrollY > 10 || !!location.hash || html.dataset.seceOpening === 'done';
    if (skip) finish();
    else {
      html.dataset.seceOpening = introFinished ? 'pending' : 'intro-wait';
      shell.inert = true;
      if (nav) nav.inert = true;
      fallbackTimer = window.setTimeout(finish, 3500);
      // All geometry reads occur once, before writes. Never query layout inside draw().
      const textWidth = text.getBoundingClientRect().width;
      const width = shell.clientWidth, height = shell.offsetHeight;
      const center = Math.min(innerHeight, height) / 2;
      context.add(() => {
        const pose = { width: 54, height: 54, center, radius: 7, outline: 0 };
        const draw = () => {
          const x = (width - pose.width) / 2, y = pose.center - pose.height / 2;
          frame.style.clipPath = `inset(${y}px ${x}px ${height - y - pose.height}px round ${pose.radius}px)`;
          outline.setAttribute('x', String(x + .5));
          outline.setAttribute('y', String(y + .5));
          outline.setAttribute('width', String(Math.max(0, pose.width - 1)));
          outline.setAttribute('height', String(Math.max(0, pose.height - 1)));
          outline.setAttribute('rx', String(pose.radius));
          outline.style.opacity = String(pose.outline);
        };
        frame.style.willChange = 'clip-path';
        gsap.set(brand, { top: center, x: textWidth / 2 + 6 });
        gsap.set(text, { opacity: 1, clipPath: 'inset(0 100% 0 0)' });
        gsap.set(chars, { opacity: 0 });
        gsap.set(content, { opacity: 0 });
        gsap.set(logo, { opacity: 0 });
        draw();
        performance.mark('sece:hero-start');
        timeline = gsap.timeline({ paused: !introFinished, onComplete: finish, defaults: { ease: 'power2.out' } });
        timeline.to(logo, { opacity: 1, duration: .25 }, 0)
          .to(text, { clipPath: 'inset(0 0% 0 0)', duration: .55, ease: 'none' }, .25)
          .to(chars, { opacity: 1, duration: .1, stagger: .05 }, .25)
          .to(brand, { x: 0, duration: .55, ease: 'none' }, .25)
          .to(pose, { width: textWidth + 66, outline: 1, duration: .55, ease: 'none', onUpdate: draw }, .25)
          .to(logo, { opacity: 0, duration: .25 }, .95)
          .to(text, { x: -21, duration: .25 }, .95)
          .to(content, { opacity: 1, duration: .4 }, .95)
          .to(pose, { width, height, center: height / 2, radius: 0, duration: 1.05, ease: 'power2.inOut', onUpdate: draw }, .95)
          .to(brand, { opacity: 0, duration: .4 }, 1.2)
          .to(pose, { outline: 0, duration: .3, onUpdate: draw }, 1.7)
          .fromTo(nav, { opacity: 0 }, { opacity: 1, duration: .3 }, 1.85);
      });
    }
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.to(shell.querySelector('.hero-scroll'), {
        scale: .96, borderRadius: 20, ease: 'none',
        scrollTrigger: { trigger: shell, start: 'top top', end: () => `+=${shell.offsetHeight * .23}`, scrub: .35, invalidateOnRefresh: true },
      });
    });
    window.addEventListener('resize', finish);
    window.addEventListener('wheel', finish, { passive: true });
    window.addEventListener('touchmove', finish, { passive: true });
    window.addEventListener('scroll', finish, { passive: true });
    window.addEventListener('keydown', settleOnKey);
    reduced.addEventListener('change', preference);
    return () => {
      finish();
      window.removeEventListener('sece:intro-finished', afterIntro);
      if (introWaitTimer !== undefined) window.clearTimeout(introWaitTimer);
      window.removeEventListener('resize', finish);
      window.removeEventListener('wheel', finish);
      window.removeEventListener('touchmove', finish);
      window.removeEventListener('scroll', finish);
      window.removeEventListener('keydown', settleOnKey);
      reduced.removeEventListener('change', preference);
      context.revert();
      media.revert();
    };
  }, []);
  return <div id="nh-shell" ref={root}>
    <div className="hero-scroll">
      <div className="hero-frame">
        <div className="hero-content">{children}</div>
        <div className="hero-identity" aria-hidden="true">
          <Image src="/images/a4c6cb95f2a6f5cb6817.webp" alt="" width={30} height={30} sizes="30px" preload />
          <div className="hero-identity-text">{Array.from('SECE, BPUT').map((char, index) => <span key={index}>{char}</span>)}</div>
        </div>
      </div>
      <svg className="hero-frame-outline" aria-hidden="true"><rect fill="none" stroke="white" strokeWidth="1" /></svg>
    </div>
  </div>;
}
