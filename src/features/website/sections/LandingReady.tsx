'use client';

import { useEffect } from 'react';
import { mountScrollEngine } from '../scroll-engine';
import 'lenis/dist/lenis.css';

/** The layout can commit before its streamed page. DOM controllers must wait
 * for this page's commit before inserting pin spacers or splitting text. */
export function LandingReady() {
  useEffect(() => {
    const hero = document.getElementById('hero');
    if (!hero) return;
    const cleanup = mountScrollEngine();
    hero.dataset.pageReady = 'true';
    window.dispatchEvent(new Event('sece:landing-ready'));
    return () => { cleanup(); delete hero.dataset.pageReady; };
  }, []);
  return null;
}
