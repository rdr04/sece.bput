import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type ContentNodes = {
  section: HTMLElement;
  heading: HTMLDivElement;
  firstRotation: HTMLSpanElement;
  firstTranslation: HTMLSpanElement;
  firstSpring: HTMLSpanElement;
  firstSticker: HTMLSpanElement;
  secondRotation: HTMLSpanElement;
  secondTranslation: HTMLSpanElement;
  secondSpring: HTMLSpanElement;
  secondSticker: HTMLSpanElement;
  gallery: HTMLDivElement;
  path: SVGPathElement;
  columns: HTMLDivElement[];
};

export function mountContentMotion({ section, heading, firstRotation, firstTranslation, firstSpring, firstSticker, secondRotation, secondTranslation, secondSpring, secondSticker, gallery, path, columns }: ContentNodes) {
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
}
