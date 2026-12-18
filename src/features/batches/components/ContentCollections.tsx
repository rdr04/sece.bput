'use client';
import Image from 'next/image';
import { ContentState } from '@/components/content-state/ContentPlaceholder';
import { useRef, useState, useEffect, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import type { Entry, Memory } from '../types';
import { safePublicUrl } from '../services/model';
function Detail({ title, trigger, children }: { title: string; trigger: ReactNode; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null), button = useRef<HTMLButtonElement>(null);
  const animation = useRef<gsap.core.Timeline | null>(null); const [open, setOpen] = useState(false);
  useEffect(() => () => { animation.current?.kill(); }, []);
  function show() {
    gsap.registerPlugin(Flip); const state = Flip.getState(button.current!);
    flushSync(() => setOpen(true)); dialog.current!.showModal();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) animation.current = Flip.from(state, { targets: dialog.current!.querySelector('.detail-content'), duration: .45, ease: 'power3.inOut', scale: true });
  }
  function close() { animation.current?.kill(); dialog.current?.close(); setOpen(false); button.current?.focus(); }
  return <><button ref={button} className="tile" onClick={show}>{trigger}</button><dialog ref={dialog} className="modal" aria-label={title} onCancel={e => { e.preventDefault(); close(); }} onClick={e => { if (e.target === dialog.current) close(); }} data-lenis-prevent><button className="circle close" onClick={close} aria-label="Close detail">×</button>{open && <div className="detail-content"><h2>{title}</h2>{children}</div>}</dialog></>;
}
export function ProjectsGrid({ entries }: { entries: Entry[] }) {
  return entries.length ? <div className="bento">{entries.map(e => <Detail key={e.id} title={e.title} trigger={<><div><h3>{e.title}</h3><p>{e.description}</p><span className="more">Explore ↗</span></div></>}><p>{e.description}</p>{e.image && <Image src={e.image} alt={e.title} width={1200} height={800} sizes="90vw" />}{e.url && safePublicUrl(e.url) && <a href={safePublicUrl(e.url)} rel="noopener noreferrer" target="_blank">View project ↗</a>}</Detail>)}</div> : <ContentState kind="project" className="bento" />;
}
export function Achievements({ entries }: { entries: Entry[] }) {
  return entries.length ? <div className="awards">{entries.map(e => <article className="award" key={e.id}><span className="award-icon" aria-hidden="true">✦</span><div><h3>{e.title}</h3><p>{e.description}</p></div></article>)}</div> : <ContentState kind="achievement" className="awards" />;
}
export function MemoriesGallery({ memories }: { memories: Memory[] }) {
  return memories.length ? <div className="gallery">{memories.map(m => <Detail key={m.id} title={m.caption} trigger={m.kind === 'image' ? <Image src={m.src} alt={m.caption} width={600} height={400} sizes="(max-width: 650px) 45vw, 30vw" /> : <span>Play video ↗ {m.caption}</span>}>{m.kind === 'image' ? <Image src={m.src} alt={m.caption} width={1400} height={950} sizes="90vw" /> : <video src={m.src} controls preload="none" aria-label={m.caption} />}</Detail>)}</div> : <ContentState kind="gallery" className="gallery" />;
}
