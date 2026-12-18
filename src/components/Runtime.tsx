'use client';
import {useEffect, useRef} from 'react';
import {usePathname, useRouter} from 'next/navigation';

const loaded = new Map<string, Promise<void>>();
function loadScript(src: string) {
  if (!loaded.has(src)) loaded.set(src, new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = false;
    script.onload = () => resolve();
    script.onerror = () => { loaded.delete(src); reject(new Error(`Unable to load ${src}`)); };
    document.body.append(script);
  }));
  return loaded.get(src)!;
}

/** Original DOM animation controllers are document-scoped. Separate root layouts
 * enforce a document boundary between portals; Next navigation within each portal
 * keeps one controller, sidebar, and demo session alive. */
export function Runtime({surface}: {surface:'website'|'software'|'student'|'cards'}) {
  const pathname=usePathname();
  const router=useRouter();
  const ready=useRef(false);
  const previewUnavailable = (surface==='student'||surface==='software') && process.env.NODE_ENV !== 'development';
  useEffect(()=>{
    if(previewUnavailable)return;
    const standaloneEventsPage=surface==='website'&&(pathname==='/events'||pathname.startsWith('/batches'));
    const navigate=(event:Event)=>{
      const detail=(event as CustomEvent<{path:string;replace?:boolean}>).detail;
      if(detail.replace)router.replace(detail.path); else router.push(detail.path);
    };
    window.addEventListener('sece:navigate',navigate);
    let cancelled=false;
    let disposeWebsite: (() => void) | undefined;
    let releaseReady: (() => void) | undefined;
    (async()=>{
      if(surface==='website' && !standaloneEventsPage && document.getElementById('hero')?.dataset.pageReady !== 'true') {
        await new Promise<void>(resolve => {
          const ready = () => { window.removeEventListener('sece:landing-ready', ready); resolve(); };
          releaseReady = ready;
          window.addEventListener('sece:landing-ready', ready);
        });
      }
      if(cancelled)return;
      if (surface === 'website' && !standaloneEventsPage) {
        await Promise.all([loadScript('/runtime/motion.js'), loadScript('/runtime/bridge.js'), loadScript('/runtime/website.js')]);
      } else await loadScript('/runtime/motion.js');
      if(cancelled)return;
      if(ready.current||standaloneEventsPage)return;
      if(surface==='website'){
        // React sections and retained controllers must share one GSAP registry.
        const [{gsap},{ScrollTrigger}]=await Promise.all([import('gsap'),import('gsap/ScrollTrigger')]);
        if(cancelled)return;
        gsap.registerPlugin(ScrollTrigger);
        Object.assign(window,{gsap,ScrollTrigger});
      } else await loadScript('/vendor/gsap.min.js');
      if(cancelled)return;
      if(surface==='student'||surface==='software')await loadScript('/dev/runtime/academic.js');
      if(cancelled)return;
      if (surface !== 'website') await loadScript('/runtime/bridge.js');
      if(cancelled)return;
      if (surface !== 'website') await loadScript(`${surface === 'student' || surface === 'software' ? '/dev/runtime' : '/runtime'}/${surface}.js`);
      if(cancelled)return;
      if(surface==='website') {
        disposeWebsite = (window as Window & { __seceMountWebsite?: () => () => void }).__seceMountWebsite?.();
      }
      if(surface==='student')await loadScript('/dev/runtime/student-agents.js');
      if(surface==='software')await loadScript('/dev/runtime/tables.js');
      if(!cancelled){ready.current=true;window.dispatchEvent(new Event('sece:route'));}
    })().catch(error=>{
      console.error(error);
      const status=document.getElementById('runtime-status');
      if(status){status.hidden=false;status.textContent='Interactive preview could not load. Refresh to retry.';}
    });
    return ()=>{
      cancelled=true;
      releaseReady?.();
      disposeWebsite?.();
      if(surface==='website')ready.current=false;
      window.removeEventListener('sece:navigate',navigate);
    };
  },[surface,router,pathname,previewUnavailable]);
  useEffect(()=>{if(!previewUnavailable&&ready.current)window.dispatchEvent(new Event('sece:route'));},[pathname,previewUnavailable]);
  return previewUnavailable ? null : <p id="runtime-status" role="status" hidden />;
}

