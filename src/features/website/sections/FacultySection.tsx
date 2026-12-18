"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent, PointerEvent } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { facultyMembers } from "./faculty-data";
import "./faculty.css";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

function initials(name: string) {
  return name.replace(/^(Dr\.?|Prof\.?|Professor)\s+/i, "").split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

export function FacultySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef({ atStart: true, atEnd: false, current: 0 });
  const metricsRef = useRef({ max: 0, step: 1 });
  const [position, setPosition] = useState({ atStart: true, atEnd: false, current: 0 });
  const [failedPhotos, setFailedPhotos] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const draggingRef = useRef(false);
  const drag = useRef({ pointerId: -1, startX: 0, lastX: 0, lastTime: 0, startScroll: 0, velocity: 0, moved: false });
  const elements = useRef<{ section: HTMLElement; track: HTMLDivElement; header: HTMLElement; eyebrow: HTMLElement; titleLines: HTMLElement[]; titleAccent: HTMLElement; controls: HTMLElement[]; people: HTMLElement[]; photos: HTMLElement[]; names: HTMLElement[]; roles: HTMLElement[]; roleLines: HTMLElement[]; rules: HTMLElement[]; progress: HTMLElement; dot: HTMLElement } | null>(null);
  const progressTo = useRef<((value: number) => void) | null>(null);

  const measure = useCallback(() => {
    const el = elements.current;
    if (!el) return;
    const { max, step } = metricsRef.current;
    const x = Math.min(max, Math.max(0, el.track.scrollLeft));
    const next = { atStart: x <= 2, atEnd: x >= max - 2, current: Math.min(facultyMembers.length, Math.floor(x / step) + 1) };
    const previous = positionRef.current;
    if (previous.atStart !== next.atStart || previous.atEnd !== next.atEnd || previous.current !== next.current) {
      positionRef.current = next;
      setPosition(next);
    }
    progressTo.current?.(max ? x / max : 0);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;
    const header = section.querySelector<HTMLElement>(".faculty-heading")!;
    const eyebrow = section.querySelector<HTMLElement>(".faculty-eyebrow")!;
    const titleLines = Array.from(section.querySelectorAll<HTMLElement>(".faculty-title-mask"));
    const titleAccent = section.querySelector<HTMLElement>(".faculty-heading em")!;
    const controls = Array.from(section.querySelectorAll<HTMLElement>(".faculty-controls button"));
    const people = Array.from(track.querySelectorAll<HTMLElement>(".faculty"));
    const photos = people.map((person) => person.querySelector<HTMLElement>(".faculty-photo")!);
    const photoImages = people.map((person) => person.querySelector<HTMLElement>(".faculty-photo img, .faculty-initials")!);
    const names = people.map((person) => person.querySelector<HTMLElement>(".faculty-name-mask")!);
    const roles = people.map((person) => person.querySelector<HTMLElement>(".faculty-role-mask")!);
    const roleLines = people.map((person) => person.querySelector<HTMLElement>(".faculty-designation-underline")!);
    const rules = people.map((person) => person.querySelector<HTMLElement>(".faculty-rule")!);
    const progress = section.querySelector<HTMLElement>(".faculty-progress span")!;
    const dot = section.querySelector<HTMLElement>(".faculty-eyebrow-dot")!;
    const touchDevice = matchMedia("(pointer: coarse), (max-width: 820px)").matches;
    const observers: IntersectionObserver[] = [];
    elements.current = { section, track, header, eyebrow, titleLines, titleAccent, controls, people, photos, names, roles, roleLines, rules, progress, dot };
    const updateMetrics = () => {
      const first = people[0];
      metricsRef.current = {
        max: Math.max(0, track.scrollWidth - track.clientWidth),
        step: first ? first.offsetWidth + parseFloat(getComputedStyle(track).columnGap || "0") : 1,
      };
      measure();
      if (!touchDevice) ScrollTrigger.refresh();
    };
    updateMetrics();

    const resize = new ResizeObserver(updateMetrics);
    resize.observe(track);
    let scrollFrame = 0;
    const onScroll = () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => { scrollFrame = 0; measure(); });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    const onImagesReady = () => { if (!touchDevice) ScrollTrigger.refresh(); };
    const images = Array.from(track.querySelectorAll<HTMLImageElement>("img"));
    void Promise.all(images.map((image) => image.decode().catch(() => undefined))).then(onImagesReady);
    const onFontReady = () => { if (!touchDevice) ScrollTrigger.refresh(); };
    void document.fonts?.ready.then(onFontReady);

    gsap.defaults({ ease: "power3.out", duration: 0.6 });
    const media = gsap.matchMedia();
    const context = gsap.context(() => {
      media.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set([eyebrow, ...titleLines, ...controls, ...people, ...photos, ...photoImages, ...names, ...roles, ...rules, titleAccent, dot, progress], { clearProps: "all" });
      });

      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(eyebrow, { autoAlpha: 0, y: 14 });
        gsap.set(titleLines, { yPercent: 110 });
        gsap.set(titleAccent, { transformOrigin: "left center", scaleX: 0 });
        gsap.set(controls, { autoAlpha: 0, scale: 0.7 });
        gsap.set(people, { autoAlpha: 0, yPercent: 14 });
        if (!touchDevice) {
          gsap.set(photos, { clipPath: "inset(100% 0 0 0)" });
          gsap.set(photoImages, { scale: 1.12, y: 24 });
        }
        gsap.set([names, roles], { yPercent: 110 });
        gsap.set(rules, { transformOrigin: "left center", scaleX: 0 });
        gsap.set(progress, { transformOrigin: "left center", scaleX: 0 });
        gsap.set(dot, { scale: 0.7, autoAlpha: 0.4 });

        const firstVisible = people.filter((person) => {
          const rect = person.getBoundingClientRect();
          const trackRect = track.getBoundingClientRect();
          return rect.left < trackRect.right && rect.right > trackRect.left;
        });
        const visibleSet = new Set(firstVisible);
        const revealPerson = (person: HTMLElement, index: number, duration: number, delay = 0) => {
          const i = people.indexOf(person);
          const tl = gsap.timeline({ delay });
          tl.to(person, { autoAlpha: 1, yPercent: 0, duration: duration * 0.9 }, 0);
          if (!touchDevice) {
            tl.to(photos[i], { clipPath: "inset(0% 0 0 0)", duration, ease: "expo.out" }, 0)
              .to(photoImages[i], { scale: 1, y: 0, duration, ease: "expo.out", clearProps: "transform" }, 0);
          }
          tl.to(names[i], { yPercent: 0, duration: duration * 0.85, ease: "expo.out" }, 0.14)
            .to(roles[i], { yPercent: 0, duration: duration * 0.85, ease: "expo.out" }, 0.22)
            .to(rules[i], { scaleX: 1, duration: 0.8 }, 0.2)
            .set(person, { clearProps: "transform,opacity" });
        };
        const intro = gsap.timeline({
          paused: touchDevice,
          ...(touchDevice ? {} : { scrollTrigger: { trigger: section, start: "top 78%", once: true } }),
        });
        intro.to(eyebrow, { autoAlpha: 1, y: 0, duration: 0.6 }, 0)
          .to(titleLines, { yPercent: 0, duration: 0.9, stagger: 0.12, ease: "expo.out" }, 0.1)
          .to(controls, { scale: 1, autoAlpha: 1, duration: 0.5, stagger: 0.08, ease: "back.out(2)" }, 0.3)
          .to(titleAccent, { scaleX: 1, duration: 0.55 }, 0.95)
          .to(dot, { scale: 1.6, autoAlpha: 0.4, duration: 0.25, yoyo: true, repeat: 1 }, 1.1)
          .to(progress, { scaleX: 1, duration: 0.8 }, 0.9)
          .call(() => firstVisible.forEach((person, index) => revealPerson(person, index, 1, 0.35 + index * 0.09)), undefined, 0);

        if (touchDevice) {
          const sectionObserver = new IntersectionObserver(([entry], observer) => {
            if (entry.isIntersecting) { intro.play(); observer.disconnect(); }
          }, { threshold: 0.05 });
          sectionObserver.observe(section);
          observers.push(sectionObserver);
          const peopleObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              revealPerson(entry.target as HTMLElement, people.indexOf(entry.target as HTMLElement), 0.7);
              observer.unobserve(entry.target);
            });
          }, { root: track, threshold: 0.15 });
          people.filter((person) => !visibleSet.has(person)).forEach((person) => peopleObserver.observe(person));
          observers.push(peopleObserver);
        } else {
          people.filter((person) => !visibleSet.has(person)).forEach((person) => {
            ScrollTrigger.create({ trigger: person, scroller: track, horizontal: true, start: "left 90%", once: true, onEnter: () => revealPerson(person, people.indexOf(person), 0.8) });
          });
        }

        gsap.matchMedia().add("(hover: hover) and (pointer: fine)", () => {
          const leaveTweens: Array<() => void> = [];
          people.forEach((person, index) => {
            const photo = photoImages[index];
            const name = person.querySelector<HTMLElement>("h3")!;
            const underline = roleLines[index];
            const rule = rules[index];
            const xTo = gsap.quickTo(photo, "x", { duration: 0.6, ease: "power3.out", overwrite: "auto" });
            const yTo = gsap.quickTo(photo, "y", { duration: 0.6, ease: "power3.out", overwrite: "auto" });
            const moveTo = gsap.quickTo(person, "x", { duration: 0.35, ease: "power3.out", overwrite: "auto" });
            const onEnter = () => {
              if (draggingRef.current) return;
              gsap.to(photo, { y: -8, scale: 1.03, duration: 0.5, overwrite: "auto", willChange: "transform" });
              gsap.to(name, { x: 4, duration: 0.3, overwrite: "auto" });
              gsap.to(underline, { scaleX: 1, duration: 0.4, overwrite: "auto" });
              gsap.to(rule, { backgroundColor: "var(--faculty-blue)", scaleX: 1, duration: 0.3, overwrite: "auto" });
              people.filter((_, siblingIndex) => siblingIndex !== index).forEach((sibling) => gsap.to(sibling, { opacity: 0.55, duration: 0.4, overwrite: "auto" }));
            };
            const onMove = (event: globalThis.PointerEvent) => {
              const rect = person.getBoundingClientRect();
              const nx = (event.clientX - rect.left) / rect.width - 0.5;
              const ny = (event.clientY - rect.top) / rect.height - 0.5;
              xTo(gsap.utils.clamp(-8, 8, nx * 16));
              yTo(gsap.utils.clamp(-6, 6, ny * 12));
              moveTo(gsap.utils.clamp(-6, 6, nx * 12));
            };
            const onLeave = () => {
              gsap.to(photo, { y: 0, x: 0, scale: 1, duration: 0.45, ease: "power3.out", overwrite: "auto", clearProps: "willChange" });
              gsap.to(name, { x: 0, duration: 0.3, overwrite: "auto" });
              gsap.to(underline, { scaleX: 0, duration: 0.25, overwrite: "auto" });
              gsap.to(rule, { backgroundColor: "#d9dde4", duration: 0.3, overwrite: "auto" });
              gsap.to(people, { opacity: 1, duration: 0.4, overwrite: "auto" });
              moveTo(0); xTo(0); yTo(0);
            };
            const onPress = () => gsap.to(photo, { scale: 0.98, duration: 0.15, overwrite: "auto" });
            const onRelease = () => gsap.to(photo, { scale: 1, duration: 0.45, ease: "back.out(3)", overwrite: "auto" });
            person.addEventListener("mouseenter", onEnter);
            person.addEventListener("pointermove", onMove);
            person.addEventListener("mouseleave", onLeave);
            person.addEventListener("pointerdown", onPress);
            person.addEventListener("pointerup", onRelease);
            person.addEventListener("focusin", onEnter);
            person.addEventListener("focusout", onLeave);
            leaveTweens.push(() => {
              person.removeEventListener("mouseenter", onEnter); person.removeEventListener("pointermove", onMove);
              person.removeEventListener("mouseleave", onLeave); person.removeEventListener("pointerdown", onPress);
              person.removeEventListener("pointerup", onRelease); person.removeEventListener("focusin", onEnter);
              person.removeEventListener("focusout", onLeave);
            });
          });
          return () => leaveTweens.forEach((cleanup) => cleanup());
        });

        if (!touchDevice) photoImages.forEach((photo, index) => {
          ScrollTrigger.create({ trigger: photos[index], start: "top bottom", end: "bottom top", scrub: 0.6, onUpdate: (self) => gsap.set(photo, { y: gsap.utils.mapRange(0, 1, 20, -20, self.progress) * (0.9 + index * 0.04) }) });
        });
      });
    }, section);

    const setProgress = touchDevice
      ? (value: number) => { progress.style.transform = `scaleX(${value})`; }
      : gsap.quickTo(progress, "scaleX", { duration: 0.3, ease: "power3.out", overwrite: "auto" });
    progressTo.current = setProgress;
    measure();
    return () => {
      progressTo.current = null;
      if (scrollFrame) cancelAnimationFrame(scrollFrame);
      track.removeEventListener("scroll", onScroll);
      resize.disconnect();
      observers.forEach((observer) => observer.disconnect());
      media.revert();
      context.revert();
      elements.current = null;
    };
  }, [measure]);

  const move = (direction: -1 | 1) => {
    const el = elements.current;
    if (!el) return;
    const first = el.people[0];
    const gap = parseFloat(getComputedStyle(el.track).columnGap || "0");
    const max = Math.max(0, el.track.scrollWidth - el.track.clientWidth);
    const target = gsap.utils.clamp(0, max, el.track.scrollLeft + direction * (first.offsetWidth + gap));
    gsap.to(el.track, { scrollTo: { x: target, autoKill: true }, duration: 0.8, ease: "power3.inOut", overwrite: "auto" });
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const el = elements.current;
    if (!el) return;
    drag.current = { pointerId: event.pointerId, startX: event.clientX, lastX: event.clientX, lastTime: performance.now(), startScroll: el.track.scrollLeft, velocity: 0, moved: false };
    el.track.setPointerCapture(event.pointerId);
    draggingRef.current = true;
    setDragging(true);
    gsap.to(el.photos, { scale: 0.98, duration: 0.15, overwrite: "auto" });
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const el = elements.current;
    if (!el || drag.current.pointerId !== event.pointerId) return;
    const delta = event.clientX - drag.current.startX;
    const now = performance.now();
    const elapsed = Math.max(1, now - drag.current.lastTime);
    const velocity = (event.clientX - drag.current.lastX) / elapsed;
    drag.current.velocity = velocity;
    drag.current.lastX = event.clientX; drag.current.lastTime = now;
    if (Math.abs(delta) > 6) drag.current.moved = true;
    if (!drag.current.moved) return;
    const max = Math.max(0, el.track.scrollWidth - el.track.clientWidth);
    const raw = drag.current.startScroll - delta;
    const bounded = gsap.utils.clamp(-40, max + 40, raw);
    el.track.scrollLeft = bounded;
    const lean = gsap.utils.clamp(-3, 3, -velocity * 1.5);
    gsap.quickTo(el.people, "skewX", { duration: 0.2, ease: "power3.out", overwrite: "auto" })(lean);
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const el = elements.current;
    if (!el || drag.current.pointerId !== event.pointerId) return;
    if (el.track.hasPointerCapture(event.pointerId)) el.track.releasePointerCapture(event.pointerId);
    const max = Math.max(0, el.track.scrollWidth - el.track.clientWidth);
    const first = el.people[0];
    const step = first.offsetWidth + parseFloat(getComputedStyle(el.track).columnGap || "0");
    const coast = gsap.utils.clamp(-step * 0.7, step * 0.7, -drag.current.velocity * 250);
    const projected = gsap.utils.clamp(0, max, el.track.scrollLeft + coast);
    const snap = gsap.utils.clamp(0, max, Math.round(projected / step) * step);
    const bounced = gsap.utils.clamp(0, max, el.track.scrollLeft);
    gsap.to(el.track, { scrollTo: { x: snap }, duration: Math.abs(bounced - el.track.scrollLeft) > 0 ? 0.6 : 0.55, ease: "power3.out", overwrite: "auto" });
    gsap.to(el.people, { skewX: 0, duration: 0.9, ease: "elastic.out(1,0.6)", overwrite: "auto" });
    gsap.to(el.photos, { scale: 1, duration: 0.45, ease: "back.out(3)", overwrite: "auto" });
    drag.current.pointerId = -1;
    draggingRef.current = false;
    setDragging(false);
  };
  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (!drag.current.moved) return;
    event.preventDefault(); event.stopPropagation(); drag.current.moved = false;
  };

  return (
    <section className="faculty-section" id="faculty" aria-labelledby="faculty-title" ref={sectionRef}>
      <div className="faculty-heading">
        <div>
          <p className="faculty-eyebrow"><span className="faculty-eyebrow-dot" aria-hidden="true" />Our faculty</p>
          <h2 id="faculty-title"><span className="faculty-title-mask"><span>Meet the people</span></span> <span className="faculty-title-mask"><em>behind SECE.</em></span></h2>
        </div>
        <div className="faculty-controls">
          <span className="faculty-counter" aria-live="polite"><span>{String(position.current).padStart(2, "0")}</span> / {String(facultyMembers.length).padStart(2, "0")}</span>
          <button type="button" aria-label="Previous faculty" onClick={() => move(-1)} disabled={position.atStart}><span aria-hidden="true">←</span></button>
          <button type="button" aria-label="Next faculty" onClick={() => move(1)} disabled={position.atEnd}><span aria-hidden="true">→</span></button>
        </div>
      </div>
      <div className={`faculty-track${dragging ? " is-dragging" : ""}`} role="region" aria-roledescription="carousel" aria-label="Faculty members" tabIndex={0} ref={trackRef}
        onKeyDown={(event) => { if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); } if (event.key === "ArrowRight") { event.preventDefault(); move(1); } if (event.key === "Home") { event.preventDefault(); const track = elements.current?.track; if (track) gsap.to(track, { scrollTo: { x: 0 }, duration: 0.8, ease: "power3.inOut" }); } if (event.key === "End") { event.preventDefault(); const track = elements.current?.track; if (track) gsap.to(track, { scrollTo: { x: track.scrollWidth - track.clientWidth }, duration: 0.8, ease: "power3.inOut" }); } }}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onClickCapture={onClickCapture}>
        {facultyMembers.map((person, index) => {
          const hasPhoto = Boolean(person.photo) && !failedPhotos.includes(person.id);
          return <article className="faculty" key={person.id} aria-label={person.name} data-speed={(0.9 + index * 0.04).toFixed(2)}>
            <div className="faculty-photo">{hasPhoto ? <Image src={person.photo!} alt={person.alt} width={800} height={1000} sizes="(max-width: 820px) 70vw, 22vw" priority={index < 2} loading={index < 2 ? "eager" : "lazy"} onLoad={(event) => gsap.to(event.currentTarget, { autoAlpha: 1, duration: 0.5, overwrite: "auto" })} onError={() => setFailedPhotos((current) => current.includes(person.id) ? current : [...current, person.id])} /> : <span className="faculty-initials" aria-label={`${person.name} portrait unavailable`}>{initials(person.name)}</span>}</div>
            <h3 className="faculty-name-mask"><span>{person.name}</span></h3>
            <p className="faculty-designation"><span className="faculty-role-mask"><span>{person.designation}</span></span><span className="faculty-designation-underline" aria-hidden="true" /></p>
            <span className="faculty-rule" aria-hidden="true" />
          </article>;
        })}
      </div>
      <div className="faculty-progress" aria-hidden="true"><span /></div>
    </section>
  );
}
