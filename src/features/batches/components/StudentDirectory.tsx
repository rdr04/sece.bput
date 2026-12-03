'use client';
import Image from 'next/image';
import { ContentPlaceholder } from '@/components/content-state/ContentPlaceholder';
import { useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import type { PublicPortfolio } from '../types';
import { filterStudents } from '../services/model';
import { LegacyLink } from './LegacyLink';
export function StudentDirectory({ students }: { students: PublicPortfolio[] }) {
  const params = useSearchParams(); const [query, setQuery] = useState(params.get('q') || ''), [skill, setSkill] = useState(params.get('skill') || 'All');
  useEffect(() => { setQuery(params.get('q') || ''); setSkill(params.get('skill') || 'All'); }, [params]);
  useEffect(() => { try { if (sessionStorage.getItem('sece-legacy-restore') === 'true') { const saved = JSON.parse(sessionStorage.getItem('sece-legacy-directory') || 'null'); if (saved?.path === location.pathname + location.search) { requestAnimationFrame(() => window.scrollTo({ top: saved.scroll, behavior: 'instant' })); sessionStorage.removeItem('sece-legacy-restore'); } } } catch {} }, []);
  function update(q: string, s: string) { setQuery(q); setSkill(s); const url = new URL(location.href); q ? url.searchParams.set('q', q) : url.searchParams.delete('q'); s === 'All' ? url.searchParams.delete('skill') : url.searchParams.set('skill', s); history.replaceState(null, '', url); }
  const filtered = filterStudents(students, query, skill), skills = ['All', ...new Set(students.flatMap(s => s.skills))];
  const placeholderCount = Math.max(0, 4 - students.length);
  return <section className="section" id="students"><div className="section-head"><div><div className="eyebrow muted">01 / MEET THE BATCH</div><h2>Different minds.<br/><em>One generation.</em></h2></div><label className="search">⌕ <input aria-label="Search students" placeholder="Search names or skills" value={query} onChange={e => update(e.target.value, skill)} /></label></div><div className="filters" aria-label="Filter students by skill">{skills.map(s => <button className={`chip ${s === skill ? 'active' : ''}`} key={s} aria-pressed={s === skill} onClick={() => update(query, s)}>{s}</button>)}</div><div className="studentgrid">{filtered.map(s => {
    const card = <><div className="portrait" style={{ viewTransitionName: `portrait-${s.slug}` }}>{s.portrait ? <Image src={s.portrait} alt={s.displayName} width={480} height={540} sizes="(max-width: 650px) 45vw, 23vw" /> : <div className="identity-initial">{s.displayName.slice(0,1)}</div>}</div><div className="student-info"><h3>{s.displayName}</h3>{s.directoryOnly ? <><p>Portfolio details pending.</p><div className="student-bottom"><span>PORTRAIT PENDING</span></div></> : <><p>{s.tagline}</p><div className="student-bottom"><span>{s.projects.length} Projects · {s.achievements.length} Awards</span><span className="circle">↗</span></div></>}</div></>;
    return <LegacyLink key={s.slug} href={`/batches/${s.year}/${s.slug}`} className="student" sharedName={`portrait-${s.slug}`}>{card}</LegacyLink>;
  })}{students.length > 0 && !query.trim() && skill === 'All' && Array.from({length: placeholderCount}, (_, i) => <ContentPlaceholder key={`student-placeholder-${i}`} kind="student" />)}{!filtered.length && <div className="empty">{students.length ? 'No published portfolios match your search.' : 'Awaiting published content.'}</div>}</div><p className="muted session-note" role="status">{filtered.length} students listed</p></section>;
}
