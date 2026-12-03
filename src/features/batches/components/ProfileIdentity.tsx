'use client';

import { useCallback, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import gsap from 'gsap';
import './profile-identity.css';

/** Supply only an approved, published public profile, never the private registry. */
export type PublicIdentity = {
  slug: string;
  name: string;
  programme: string;
  admissionYear: number;
  yearLabel: string;
  role?: string;
  focus?: string;
  portraitUrl?: string;
};

export default function ProfileIdentity({ profile }: { profile: PublicIdentity }) {
  const root = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const [reversed, setReversed] = useState(false);
  const steelId = useId().replace(/:/g, '');
  const role = profile.role || profile.focus || 'ECE Student';
  const initials = profile.name.trim().split(/\s+/).slice(0, 3).map(x => x[0]).join('');
  const nameSize = Math.min(10, Math.max(3.7, 160 / Math.max(12, profile.name.length)));

  const elements = useCallback(() => {
    if (!root.current) return null;
    const q = (s: string) => root.current!.querySelector<HTMLElement>(s)!;
    return { rig: q('.badge-assembly'), card: q('.identity-drop'), rope: q('.id-lanyard'),
      turn: q('.badge-turn'), name: q('.profile-name'), rear: q('.badge-rear'),
      clip: q('.metal-clip'), shadow: q('.badge-ground-shadow') };
  }, []);

  const reset = useCallback(() => {
    timeline.current?.kill(); timeline.current = null;
    const e = elements();
    if (!e) return null;
    const targets = Object.values(e);
    gsap.killTweensOf(targets);
    gsap.set(targets, { clearProps: 'transform,opacity' });
    return e;
  }, [elements]);

  const dropCard = useCallback(() => {
    const e = reset(); if (!e) return;
    setReversed(false);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const { rig, card, rope, turn, name, rear, clip, shadow } = e;
    const bounds = rig.getBoundingClientRect();
    const start = -Math.ceil(Math.max(window.innerHeight, bounds.height) + Math.max(0, bounds.top) + 180);
    // Exact GSAP offsets, durations and easing from the corrected HTML reference.
    timeline.current = gsap.timeline({ defaults: { overwrite: 'auto' } })
      .fromTo(rig,{y:start,x:-32,rotationZ:-12,rotationX:12,z:-100},{y:0,x:0,rotationZ:0,rotationX:0,z:0,duration:.88,ease:'power3.in'},0)
      .to(rig,{y:23,duration:.14,ease:'power2.out'},.88).to(rig,{y:0,duration:.95,ease:'elastic.out(1,.5)'},1.02)
      .fromTo(rope,{scaleY:.84,rotationZ:5},{scaleY:1.14,rotationZ:-3,duration:.19,ease:'power2.out'},.78).to(rope,{scaleY:1,rotationZ:0,duration:1.05,ease:'elastic.out(1,.5)'},.97)
      .fromTo(card,{rotationZ:-25,rotationX:25,rotationY:-35,z:20},{rotationZ:14,rotationX:-19,rotationY:30,z:55,duration:.5,ease:'power2.out'},.65).to(card,{rotationZ:-8,rotationX:9,rotationY:-14,z:12,duration:.42,ease:'power2.inOut'},1.15).to(card,{rotationZ:0,rotationX:0,rotationY:0,z:0,duration:1.15,ease:'elastic.out(1,.6)'},1.57)
      .fromTo(rear,{z:-26,x:-10,y:4,rotationZ:20},{z:-26,x:-10,y:4,rotationZ:10,duration:1.5,ease:'elastic.out(1,.55)'},.88)
      .fromTo(clip,{z:10,rotationZ:-17,rotationY:25},{z:10,rotationZ:0,rotationY:0,duration:1.45,ease:'elastic.out(1,.5)'},.82)
      .fromTo(shadow,{opacity:0},{opacity:1,duration:.65,ease:'power2.out'},.68)
      .fromTo(name,{y:26,opacity:0},{y:0,opacity:1,duration:.75,ease:'power3.out'},.48)
      .to(rear,{opacity:0,duration:.14,ease:'power1.out'},1.87)
      .to(turn,{rotationY:86,rotationX:-18,rotationZ:8,z:62,duration:.46,ease:'power2.in'},2.05).to(turn,{rotationY:180,rotationX:0,rotationZ:0,z:0,duration:.54,ease:'power3.out'},2.51).call(()=>setReversed(true),[],3.05)
      .to(turn,{rotationY:270,rotationX:16,rotationZ:-7,z:58,duration:.43,ease:'power2.in'},3.58).to(turn,{rotationY:360,rotationX:0,rotationZ:0,z:0,duration:.56,ease:'power3.out'},4.01).call(()=>{gsap.set(turn,{rotationY:0});setReversed(false)},[],4.57).to(rear,{opacity:1,duration:.22,ease:'power2.out'},4.57);
  }, [reset]);

  const flipCard = useCallback(() => {
    const current = elements(); if (!current) return;
    const transform = getComputedStyle(current.turn).transform;
    const next = new DOMMatrixReadOnly(transform === 'none' ? undefined : transform).m33 >= 0;
    const e = reset(); if (!e) return;
    const { turn, rear } = e;
    const target = next ? 180 : 0, from = next ? 0 : 180;
    setReversed(next);
    gsap.set(rear,{opacity:0});
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(turn,{rotationY:target});gsap.set(rear,{opacity:next?0:1});return;
    }
    gsap.set(turn,{rotationY:from,rotationX:0,rotationZ:0,z:0});
    timeline.current = gsap.timeline()
      .to(turn,{rotationY:from+(target-from)*.48,rotationX:-17,rotationZ:7,z:65,duration:.38,ease:'power2.in'})
      .to(turn,{rotationY:target,rotationX:0,rotationZ:0,z:0,duration:.48,ease:'power3.out'});
    if (!next) timeline.current.to(rear,{opacity:1,duration:.22,ease:'power2.out'});
  }, [elements, reset]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => dropCard(), root);
    return () => { timeline.current?.kill(); timeline.current = null; ctx.revert(); };
  }, [profile.slug, dropCard]);

  return (
    <div className="sece-profile-id" ref={root}>
      <section className="identity-stage" aria-label="Student portfolio identity">
        <div className="badge-stage">
          <span className="stage-label">SECE / LEGACY<strong>{role}</strong><small>{profile.programme} · Batch {profile.admissionYear}</small></span>
          <div className="card-tools"><button type="button" onClick={flipCard} aria-pressed={reversed}>Flip card ↔</button><button type="button" onClick={dropCard}>Replay ↻</button></div>
          <div className="badge-ground-shadow" aria-hidden="true" />
          <div className="badge-assembly">
            <div className="id-lanyard" aria-hidden="true"><span>SECE<br/>LEGACY</span><b>✳</b></div>
            <div className="metal-clip" aria-hidden="true">
              <svg viewBox="0 0 100 110" width="100%" height="100%">
                <defs><linearGradient id={steelId} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#606c7b"/><stop offset=".22" stopColor="#f3f7ff"/><stop offset=".43" stopColor="#9ca7b6"/><stop offset=".7" stopColor="#f1f6fb"/><stop offset="1" stopColor="#627082"/></linearGradient></defs>
                <path d="M20 9 Q9 10 11 29 Q16 52 50 53 Q84 52 89 29 Q91 10 80 9" fill="none" stroke={`url(#${steelId})`} strokeWidth="8" strokeLinecap="round"/>
                <rect x="36" y="48" width="28" height="10" rx="5" fill={`url(#${steelId})`}/>
                <path d="M49 58 C38 73 64 80 54 93 C44 106 29 98 34 88" fill="none" stroke={`url(#${steelId})`} strokeWidth="11" strokeLinecap="round"/>
                <path d="M54 59 L64 78 L56 83 L48 72 Z" fill={`url(#${steelId})`}/><circle cx="49" cy="67" r="3" fill="#4e5967"/>
              </svg>
            </div>
            <div className="identity-drop">
              <div className="badge-back badge-rear" aria-hidden="true"><span>SECE.<br/>LEGACY</span></div>
              <div className="badge-turn">
                <div className="badge-core" aria-hidden="true"/>
                {['left','right','top','bottom'].map(side=><i key={side} className={`badge-edge edge-${side}`} aria-hidden="true"/>)}
                <div className="badge-face badge-face-front" aria-hidden={reversed}>
                  <div className="badge-front"><div className="badge-slot" aria-hidden="true"/>
                    <div className="id-header"><span>SECE<span className="badge-brand-dot">.</span><small>LEGACY / BPUT</small></span><span className="badge-star">✳</span></div>
                    <div className="id-portrait" data-shared-target={`portrait-${profile.slug}`} style={{ viewTransitionName: `portrait-${profile.slug}` }}>{profile.portraitUrl ? <img src={profile.portraitUrl} alt="" width={220} height={240}/> : <><div className="identity-initial">{initials}</div><span className="photo-pending">PORTRAIT PENDING</span></>}</div>
                    <div className="id-main"><h2>{profile.name}</h2><em>{role}</em><p>{profile.programme} · {profile.yearLabel}</p></div>
                    <div className="id-footer"><span>BATCH {profile.admissionYear}</span><span>SECE LEGACY</span></div>
                  </div>
                </div>
                <div className="badge-face badge-face-back" aria-hidden={!reversed}>
                  <div className="back-title">SECE<span>.</span></div><div className="eyebrow" style={{color:'#a9ccff'}}>PUBLIC PORTFOLIO</div>
                  <dl>{[['Name',profile.name],['Programme',profile.programme],['Admission year',`${profile.admissionYear} · ${profile.yearLabel}`],['Role / interest',role]].map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
                  <p className="reverse-note">SECE LEGACY · Public portfolio</p>
                </div>
              </div>
            </div>
          </div>
          <h1 className="profile-name" style={{'--name-size':`${nameSize}vw`} as CSSProperties}>{profile.name}</h1>
          <span className="stage-caption">01 / DIGITAL YEARBOOK &nbsp; — &nbsp; SCROLL TO DISCOVER THE JOURNEY ↓</span>
        </div>
      </section>
    </div>
  );
}
