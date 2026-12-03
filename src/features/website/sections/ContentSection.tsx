"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { Facebook, Instagram, Linkedin, Youtube } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./ContentSection.module.css";

const columns = [
  [
    {
      title: "A moment in focus",
      image: "/content/social-photo-01.jpg",
      alt: "SECE guest at a BPUT event",
    },
    {
      title: "Leading the conversation",
      image: "/content/social-photo-02.jpg",
      alt: "BPUT faculty member at a society event",
    },
  ],
  [
    {
      title: "On stage, sharing ideas",
      image: "/content/social-photo-03.jpg",
      alt: "Speaker addressing attendees at BPUT Research Conclave",
    },
    {
      title: "A warm welcome",
      image: "/content/social-photo-04.jpg",
      alt: "Guests greeting one another at a BPUT event",
    },
  ],
  [
    {
      title: "Moments between sessions",
      image: "/content/social-photo-05.jpg",
      alt: "Attendees at the BPUT Research Conclave",
    },
    {
      title: "Setting the stage",
      image: "/content/social-photo-06.jpg",
      alt: "Stage prepared for the BPUT Research Conclave",
    },
  ],
  [
    {
      title: "SECE community moments",
      image: "/content/social-photo-07.jpg",
      alt: "A moment from the SECE event archive",
    },
    {
      title: "From our event archive",
      image: "/content/social-photo-08.jpg",
      alt: "A moment from the SECE event archive",
    },
  ],
];

const socialPlatforms = [
  { label: "Instagram", Icon: Instagram },
  { label: "LinkedIn", Icon: Linkedin },
  { label: "YouTube", Icon: Youtube },
  { label: "Facebook", Icon: Facebook },
];

export default function ContentSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const firstRotationRef = useRef<HTMLSpanElement>(null);
  const firstTranslationRef = useRef<HTMLSpanElement>(null);
  const firstSpringRef = useRef<HTMLSpanElement>(null);
  const firstStickerRef = useRef<HTMLSpanElement>(null);
  const secondRotationRef = useRef<HTMLSpanElement>(null);
  const secondTranslationRef = useRef<HTMLSpanElement>(null);
  const secondSpringRef = useRef<HTMLSpanElement>(null);
  const secondStickerRef = useRef<HTMLSpanElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const columnRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    const firstRotation = firstRotationRef.current;
    const firstTranslation = firstTranslationRef.current;
    const firstSpring = firstSpringRef.current;
    const firstSticker = firstStickerRef.current;
    const secondRotation = secondRotationRef.current;
    const secondTranslation = secondTranslationRef.current;
    const secondSpring = secondSpringRef.current;
    const secondSticker = secondStickerRef.current;
    const gallery = galleryRef.current;
    const path = pathRef.current;
    const columns = columnRefs.current.filter((column) => column !== null);
    if (
      !section ||
      !heading ||
      !firstRotation ||
      !firstTranslation ||
      !firstSpring ||
      !firstSticker ||
      !secondRotation ||
      !secondTranslation ||
      !secondSpring ||
      !secondSticker ||
      !gallery ||
      !path
    )
      return;

    gsap.registerPlugin(ScrollTrigger);
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let springReset: gsap.core.Tween | undefined;
    let refreshFrame: ReturnType<typeof setTimeout> | undefined;
    const main = section.closest("main");
    let mainHeight = main?.getBoundingClientRect().height ?? 0;
    const scheduleRefresh = () => {
      if (reducedMotion) return;
      clearTimeout(refreshFrame);
      refreshFrame = setTimeout(() => {
        refreshFrame = undefined;
        ScrollTrigger.refresh();
      }, 180);
    };
    const mainObserver =
      main && !reducedMotion && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            const nextHeight = main.getBoundingClientRect().height;
            if (nextHeight === mainHeight) return;
            mainHeight = nextHeight;
            scheduleRefresh();
          })
        : undefined;
    if (main) mainObserver?.observe(main);
    const context = gsap.context(() => {
      const pathLength = path.getTotalLength();
      gsap.set(path, {
        strokeDasharray: pathLength,
        strokeDashoffset: reducedMotion ? 0 : pathLength,
        opacity: 1,
      });

      if (reducedMotion) {
        gsap.set(firstRotation, { rotation: 6 });
        gsap.set(firstTranslation, { x: 0, y: 0 });
        gsap.set(firstSpring, { scaleX: 1, scaleY: 1 });
        gsap.set(firstSticker, { opacity: 1 });
        gsap.set(secondRotation, { rotation: -6 });
        gsap.set(secondTranslation, { x: 0, y: 0 });
        gsap.set(secondSpring, { scaleX: 1, scaleY: 1 });
        gsap.set(secondSticker, { opacity: 1 });
        return;
      }

      const stickerTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: heading,
          start: "top 82%",
          end: "bottom 65%",
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      });
      const addStickerAnimation = (
        rotation: HTMLSpanElement,
        translation: HTMLSpanElement,
        spring: HTMLSpanElement,
        sticker: HTMLSpanElement,
        initial: { x: number; y: number; rotation: number },
        overshoot: { x: number; y: number; rotation: number },
        finalRotation: number,
        position: number,
      ) => {
        stickerTimeline
          .fromTo(
            translation,
            { x: initial.x, y: initial.y },
            {
              x: overshoot.x,
              y: overshoot.y,
              duration: 0.68,
              ease: "power3.out",
            },
            position,
          )
          .to(
            translation,
            { x: 0, y: 0, duration: 0.24, ease: "power2.out" },
            position + 0.68,
          )
          .fromTo(
            rotation,
            { rotation: initial.rotation },
            {
              rotation: overshoot.rotation,
              duration: 0.68,
              ease: "power3.out",
            },
            position,
          )
          .to(
            rotation,
            { rotation: finalRotation, duration: 0.24, ease: "power2.out" },
            position + 0.68,
          )
          .fromTo(
            spring,
            { scaleX: 0.98, scaleY: 1.02 },
            { scaleX: 1.01, scaleY: 0.99, duration: 0.68, ease: "power3.out" },
            position,
          )
          .to(
            spring,
            { scaleX: 1, scaleY: 1, duration: 0.24, ease: "power2.out" },
            position + 0.68,
          )
          .fromTo(
            sticker,
            { opacity: 0.65 },
            { opacity: 1, duration: 0.44, ease: "power2.out" },
            position,
          );
      };

      addStickerAnimation(
        firstRotation,
        firstTranslation,
        firstSpring,
        firstSticker,
        { x: -28, y: -20, rotation: -10 },
        { x: 2, y: 1, rotation: 7.5 },
        6,
        0,
      );
      addStickerAnimation(
        secondRotation,
        secondTranslation,
        secondSpring,
        secondSticker,
        { x: 28, y: 18, rotation: 10 },
        { x: -2, y: -1, rotation: -7.5 },
        -6,
        0.12,
      );

      const movingColumns = columns.filter(
        (column, index): column is HTMLDivElement =>
          column !== null && index % 2 === 1,
      );
      const springs = movingColumns.map((column) => ({
        y: gsap.quickTo(column, "y", {
          duration: 0.42,
          ease: "elastic.out(1,0.9)",
          overwrite: "auto",
        }),
        scaleX: gsap.quickTo(column, "scaleX", {
          duration: 0.42,
          ease: "elastic.out(1,0.9)",
          overwrite: "auto",
        }),
        scaleY: gsap.quickTo(column, "scaleY", {
          duration: 0.42,
          ease: "elastic.out(1,0.9)",
          overwrite: "auto",
        }),
        rotation: gsap.quickTo(column, "rotation", {
          duration: 0.42,
          ease: "elastic.out(1,0.9)",
          overwrite: "auto",
        }),
      }));
      const setColumnMotion = (
        spring: (typeof springs)[number],
        impulse: number,
      ) => {
        spring.y(impulse * 13);
        spring.scaleX(1 + Math.abs(impulse) * 0.009);
        spring.scaleY(1 - Math.abs(impulse) * 0.009);
        spring.rotation(impulse * 0.85);
      };
      springReset = gsap
        .delayedCall(0.14, () => {
          springs.forEach((spring) => setColumnMotion(spring, 0));
        })
        .pause();

      gsap.to(path, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: gallery,
          start: "top 85%",
          end: "bottom 65%",
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (trigger) => {
            const velocity = gsap.utils.clamp(
              -1,
              1,
              trigger.getVelocity() / 1800,
            );
            springs.forEach((spring, index) =>
              setColumnMotion(spring, velocity * (index === 0 ? 1 : -0.75)),
            );
            springReset?.restart(true);
          },
        },
      });
    }, section);
    scheduleRefresh();

    return () => {
      mainObserver?.disconnect();
      if (refreshFrame) clearTimeout(refreshFrame);
      springReset?.kill();
      context.revert();
    };
  }, []);

  return (
    <section
      className={styles.section}
      id="find-us"
      aria-labelledby="social-title"
      ref={sectionRef}
    >
      <header className={styles.header}>
        <div className={styles.heading} ref={headingRef}>
          <p className={styles.kicker}>SECE / SOCIAL MEDIA</p>
          <h2 className={styles.stickerStack} id="social-title">
            <span
              className={`${styles.stickerSlot} ${styles.stickerSlotPrimary}`}
            >
              <span className={styles.stickerRotation} ref={firstRotationRef}>
                <span
                  className={styles.stickerTranslation}
                  ref={firstTranslationRef}
                >
                  <span className={styles.stickerSpring} ref={firstSpringRef}>
                    <span
                      className={styles.stickerPrimary}
                      ref={firstStickerRef}
                    >
                      Social Media
                    </span>
                  </span>
                </span>
              </span>
            </span>
            <span
              className={`${styles.stickerSlot} ${styles.stickerSlotSecondary}`}
            >
              <span className={styles.stickerRotation} ref={secondRotationRef}>
                <span
                  className={styles.stickerTranslation}
                  ref={secondTranslationRef}
                >
                  <span className={styles.stickerSpring} ref={secondSpringRef}>
                    <span
                      className={styles.stickerSecondary}
                      ref={secondStickerRef}
                    >
                      <em>at a glance.</em>
                    </span>
                  </span>
                </span>
              </span>
            </span>
          </h2>
        </div>
        <div className={styles.intro}>
          <p>A space for the ideas, people and projects behind SECE.</p>
          <ul
            className={styles.socials}
            aria-label="SECE social media platforms"
          >
            {socialPlatforms.map(({ label, Icon }) => (
              <li key={label}>
                <span className={styles.socialIcon} title={label}>
                  <Icon aria-hidden="true" size={19} strokeWidth={2} />
                  <span className={styles.visuallyHidden}>{label}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <svg
          className={styles.bezierGraphic}
          viewBox="0 0 240 140"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M24 106C65 106 71 34 119 34S170 106 216 106"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M24 106H64M119 34H159"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="4 5"
          />
          <rect x="19" y="101" width="10" height="10" fill="currentColor" />
          <circle
            cx="64"
            cy="106"
            r="5"
            fill="#fff"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle
            cx="159"
            cy="34"
            r="5"
            fill="#fff"
            stroke="currentColor"
            strokeWidth="2"
          />
          <rect x="211" y="101" width="10" height="10" fill="currentColor" />
        </svg>
      </header>
      <div className={styles.gallery} ref={galleryRef}>
        <svg
          className={styles.pathLayer}
          viewBox="0 0 1200 700"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            ref={pathRef}
            className={styles.decorativePath}
            d="M10 650C48 605 20 485 25 392C32 350 138 343 250 346S430 369 565 370 760 343 880 346 1100 376 1175 370C1190 320 1184 210 1190 52"
          />
        </svg>
        <div className={styles.grid}>
          {columns.map((column, index) => (
            <div
              className={styles.column}
              key={index}
              ref={(element) => {
                columnRefs.current[index] = element;
              }}
            >
              <div className={styles.columnMotion}>
                {column.map((card) => (
                  <article key={card.image} className={styles.card}>
                    <h3>{card.title}</h3>
                    <Image
                      src={card.image}
                      alt={card.alt}
                      width={410}
                      height={440}
                      sizes="(max-width: 760px) 50vw, (max-width: 1200px) 25vw, 290px"
                    />
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className={styles.closing}>
        <span>SECE / SOCIAL MEDIA</span>
        <span>Skills · Projects · Startups · Stories</span>
      </div>
    </section>
  );
}
