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
  if (reduced.matches) return () => {};
  const lenis = new Lenis({
    autoRaf: false,
    smoothWheel: !reduced.matches,
    syncTouch: false,
    lerp: 0.1,
    anchors: true,
    prevent: node => node.matches('dialog, #sn-panel, .cm-panel, .project-stage'),
  });
  active = lenis;
  const diagnostics = window as Window & { __lenis?: Lenis; __ScrollTrigger?: typeof ScrollTrigger };
  diagnostics.__lenis = lenis;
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
  window.addEventListener('sece:scroll-lock', lock);
  observer.observe(document.body, { attributes: true, attributeFilter: ['style'] });
  document.querySelectorAll('dialog').forEach(dialog =>
    observer.observe(dialog, { attributes: true, attributeFilter: ['open'] }));
  lenis.on('scroll', update);
  gsap.ticker.add(tick);
  reduced.addEventListener('change', preference);
  if (process.env.NEXT_PUBLIC_SCROLL_AUDIT === '1') {
    diagnostics.__ScrollTrigger = ScrollTrigger;
  }
  lock();
  // Pin rebuilds temporarily remove thousands of pixels of scroll space. Keep
  // the reader's section/progress from the last stable viewport, not the browser's
  // clamped scrollY after those spacers have been removed.
  type Range = { node: HTMLElement; start: number; distance: number };
  let ranges: Range[] = [];
  let stableY = scrollY;
  let width = innerWidth, height = innerHeight;
  let resizeTimer = 0;
  let restoring = false;
  let anchor: { node: HTMLElement; progress: number } | undefined;
  const measureRanges = () => {
    if (restoring || width !== innerWidth || height !== innerHeight) return;
    const nodes = new Set<HTMLElement>(document.querySelectorAll(
      '#nh-shell, #vision-shell, #cm-shell, #ev-stage, .ec-scroll, .ec-volunteers, #website-main section, footer',
    ));
    ranges = [...nodes].map(node => {
      const trigger = ScrollTrigger.getAll().find(item => item.trigger === node && item.pin);
      const sticky = node.querySelector<HTMLElement>('#cm-stage, .ec-sticky');
      return { node, start: trigger ? trigger.start : node.getBoundingClientRect().top + scrollY,
        distance: Math.max(1, trigger ? trigger.end - trigger.start : node.offsetHeight - (sticky?.offsetHeight ?? 0)) };
    }).filter(range => range.distance > 0).sort((a, b) => a.start - b.start);
  };
  const rememberScroll = () => {
    if (!restoring && width === innerWidth && height === innerHeight) stableY = scrollY;
  };
  const resize = () => {
    if (!restoring) {
      const candidates = ranges.filter(range => stableY >= range.start - 1 && stableY <= range.start + range.distance + 1);
      const range = candidates.at(-1);
      anchor = range ? { node: range.node, progress: (stableY - range.start) / range.distance } : undefined;
      restoring = true;
    }
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
      lenis.resize();
      width = innerWidth; height = innerHeight;
      restoring = false;
      measureRanges();
      const range = anchor && ranges.find(range => range.node === anchor!.node);
      if (range && anchor) {
        lenis.scrollTo(range.start + range.distance * anchor.progress, { immediate: true, force: true });
        ScrollTrigger.update();
      }
      stableY = scrollY;
      anchor = undefined;
    }, 550);
  };
  const cancelAnchor = () => { anchor = undefined; };
  const cancelOnKey = (event: KeyboardEvent) => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) cancelAnchor();
  };
  window.addEventListener('scroll', rememberScroll, { passive: true });
  window.addEventListener('resize', resize);
  window.addEventListener('wheel', cancelAnchor, { passive: true });
  window.addEventListener('touchstart', cancelAnchor, { passive: true });
  window.addEventListener('keydown', cancelOnKey);
  window.addEventListener('sece:route', measureRanges);
  ScrollTrigger.addEventListener('refresh', measureRanges);
  measureRanges();
  return () => {
    window.clearTimeout(resizeTimer);
    window.removeEventListener('scroll', rememberScroll);
    window.removeEventListener('resize', resize);
    window.removeEventListener('wheel', cancelAnchor);
    window.removeEventListener('touchstart', cancelAnchor);
    window.removeEventListener('keydown', cancelOnKey);
    window.removeEventListener('sece:route', measureRanges);
    ScrollTrigger.removeEventListener('refresh', measureRanges);
    observer.disconnect();
    window.removeEventListener('sece:scroll-lock', lock);
    reduced.removeEventListener('change', preference);
    gsap.ticker.remove(tick);
    lenis.off('scroll', update);
    lenis.destroy();
    if (active === lenis) active = undefined;
    if (diagnostics.__lenis === lenis) {
      delete diagnostics.__lenis;
    }
    if (diagnostics.__ScrollTrigger === ScrollTrigger) {
      delete diagnostics.__ScrollTrigger;
    }
  };
}
