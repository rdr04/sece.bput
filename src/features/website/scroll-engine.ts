import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let active: Lenis | undefined;

export function scrollWebsiteTo(target: number | HTMLElement, immediate = false) {
  if (active) active.scrollTo(target, { immediate, force: true });
  else if (typeof target === 'number') window.scrollTo({ top: target, behavior: immediate ? 'instant' : 'smooth' });
  else target.scrollIntoView({ behavior: immediate ? 'instant' : 'smooth' });
}

export function mountScrollEngine() {
  gsap.registerPlugin(ScrollTrigger);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const lenis = new Lenis({
    autoRaf: false,
    smoothWheel: !reduced.matches,
    syncTouch: false,
    lerp: 0.1,
    anchors: true,
    prevent: node => node.matches('dialog, #sn-panel, .cm-panel, .project-stage'),
  });
  active = lenis;
  const tick = (seconds: number) => lenis.raf(seconds * 1000);
  const update = () => ScrollTrigger.update();
  const preference = () => { lenis.options.smoothWheel = !reduced.matches; };
  // A single lock decision covers all open dialogs and the mobile menu.
  const lock = () => {
    const blocked = !!document.querySelector('dialog[open]') || document.body.style.position === 'fixed';
    if (blocked && !lenis.isStopped) lenis.stop();
    if (!blocked && lenis.isStopped) lenis.start();
  };
  const observer = new MutationObserver(lock);
  observer.observe(document.body, { attributes: true, attributeFilter: ['style'] });
  document.querySelectorAll('dialog').forEach(dialog =>
    observer.observe(dialog, { attributes: true, attributeFilter: ['open'] }));
  lenis.on('scroll', update);
  gsap.ticker.add(tick);
  reduced.addEventListener('change', preference);
  const diagnostics = window as Window & { __lenis?: Lenis; __ScrollTrigger?: typeof ScrollTrigger };
  if (process.env.NEXT_PUBLIC_SCROLL_AUDIT === '1') {
    diagnostics.__lenis = lenis;
    diagnostics.__ScrollTrigger = ScrollTrigger;
  }
  lock();
  return () => {
    observer.disconnect();
    reduced.removeEventListener('change', preference);
    gsap.ticker.remove(tick);
    lenis.off('scroll', update);
    lenis.destroy();
    if (active === lenis) active = undefined;
    if (diagnostics.__lenis === lenis) {
      delete diagnostics.__lenis;
      delete diagnostics.__ScrollTrigger;
    }
  };
}
