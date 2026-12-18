'use client';

import { useEffect, useRef } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import type { BatchContent, Programme } from '../types';
import { academicStage, parseProgramme, programmeName } from '../services/model';
import { LegacyLink } from './LegacyLink';

const videoSources = [
  '/Video/HeroVideo/web/DJI_20251031153325_0286_D.mp4',
  '/Video/HeroVideo/web/DJI_20251031153656_0294_D.mp4',
  '/Video/HeroVideo/web/DJI_20251031153919_0295_D.mp4',
  '/Video/HeroVideo/web/DJI_20251031154721_0304_D.mp4',
  '/Video/HeroVideo/web/DJI_20251031155419_0315_D.mp4',
];

export function BatchSelector({ batches, session }: { batches: BatchContent[]; session: number }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const programme = parseProgramme(params.get('programme') || undefined);
  const filter = params.get('status') || 'All';

  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    next.set(key, value);
    router.replace(`${pathname}?${next}`, { scroll: false });
  }

  useEffect(() => {
    const videos = videoRefs.current.filter((video): video is HTMLVideoElement => video !== null);
    if (!videos.length) return;
    let active = 0;
    let disposed = false;
    const endListeners = videos.map((video, index) => {
      const onEnded = () => {
        if (disposed || active !== index) return;
        active = (index + 1) % videos.length;
        videos.forEach((item, itemIndex) => item.classList.toggle('is-active', itemIndex === active));
        videos[active].currentTime = 0;
        void videos[active].play().catch(() => {});
      };
      video.addEventListener('ended', onEnded);
      return onEnded;
    });
    videos[0].classList.add('is-active');
    void videos[0].play().catch(() => {});
    return () => {
      disposed = true;
      videos.forEach((video, index) => { video.removeEventListener('ended', endListeners[index]); video.pause(); });
    };
  }, []);

  const matchingBatches = batches
    .filter((batch) => batch.programme === programme)
    .filter((batch) => filter === 'All' || academicStage(batch.year, programme, session).completed === (filter === 'Graduated'));

  return <>
    <section id="generations" className="generations-hero" aria-labelledby="generations-title">
      <div className="generations-video" aria-hidden="true">
        {videoSources.map((src, index) => <video key={src} ref={(node) => { videoRefs.current[index] = node; }} muted playsInline preload={index === 0 ? 'auto' : 'metadata'} className={index === 0 ? 'is-active' : undefined}>
          <source src={src} type="video/mp4" />
        </video>)}
      </div>
      <div className="generations-content">
        <p className="generations-brand">ECE <em>BUILD.</em></p>
        <p className="eyebrow generations-kicker">01 / THE GENERATIONS</p>
        <h1 id="generations-title">Different journeys. <em>One legacy.</em></h1>
        <p className="generations-lede">Choose a programme and admission year to discover the people, work and memories of a batch.</p>
        <div className="toolbar generations-toolbar">
          <label>Programme <select value={programme} onChange={(event) => update('programme', event.target.value)}>{(['BTECH', 'DUAL'] as Programme[]).map((item) => <option key={item} value={item}>{programmeName(item)}</option>)}</select></label>
          <div className="generations-status-filter"><span className="eyebrow generations-filter-label">Batch type</span>
            <div className="segments">{['All', 'Active', 'Graduated'].map((status) => <button key={status} className={`chip ${filter === status ? 'active' : ''}`} aria-pressed={filter === status} onClick={() => update('status', status)}>{status}</button>)}</div>
          </div>
        </div>
      </div>
    </section>
    <p className="muted session-note">Academic session {session}–{session + 1} · July rollover. Graduation labels reflect expected programme completion, not individual award verification.</p>
    <div className="batchlist">{matchingBatches.map((batch, index) => <LegacyLink key={batch.year} href={`/batches/${batch.year}?programme=${programme}`} className={`batchcard ${index === 0 ? 'featured' : ''}`} sharedName={`batch-${batch.year}`}>
      <div style={{ viewTransitionName: `batch-${batch.year}` }}><span className="label">{academicStage(batch.year, programme, session).label}</span><h3>Batch {batch.year}.</h3><em>{programmeName(programme)}</em></div>
      <div className="stats-inline"><span>{batch.studentCount ?? '—'} Students</span><span>{batch.projects.length} Published projects</span><span>{batch.achievements.length} Achievements</span></div><span className="circle" aria-hidden>↗</span>
    </LegacyLink>)}</div>
    <p className="muted session-note">Student totals await an approved institutional count. Only published work is counted.</p>
  </>;
}
