'use client';
import { useEffect, useRef, type RefObject } from 'react';
import { gsap } from 'gsap';
export function useIdentityDrop(root: RefObject<HTMLElement | null>, entry: string) {
  const replay = useRef<() => void>(() => {});
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {}, root);
      ctx.add('drop', () => {
        gsap.fromTo('.identity-drop', { y: -260, rotation: -9, scale: .94, opacity: 0 }, { y: 0, rotation: 0, scale: 1, opacity: 1, duration: 1.05, ease: 'elastic.out(1, 0.62)', overwrite: true });
        gsap.fromTo('.id-lanyard', { scaleY: 0 }, { scaleY: 1, transformOrigin: 'top', duration: .7, ease: 'power3.out', overwrite: true });
        gsap.fromTo('.identity-stage-copy, .portfolio-nav', { y: 16, opacity: 0 }, { y: 0, opacity: 1, delay: .65, duration: .5, stagger: .1, overwrite: true });
      });
      replay.current = () => ctx.drop(); replay.current();
      return () => { replay.current = () => {}; ctx.revert(); };
    });
    return () => media.revert();
  }, [root, entry]);
  return () => replay.current();
}
