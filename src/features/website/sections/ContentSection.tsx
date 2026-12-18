"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { Facebook, Instagram, Linkedin, Youtube } from "lucide-react";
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

    let disposed = false;
    let cleanup: (() => void) | undefined;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      void import('./content-motion').then(({ mountContentMotion }) => {
        if (disposed) return;
        cleanup = mountContentMotion({ section, heading, firstRotation, firstTranslation, firstSpring, firstSticker, secondRotation, secondTranslation, secondSpring, secondSticker, gallery, path, columns });
      });
    }, { rootMargin: '1000px 0px' });
    observer.observe(section);
    return () => { disposed = true; observer.disconnect(); cleanup?.(); };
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
