"use client";

import { useLayoutEffect, type RefObject } from "react";
import { gsap } from "gsap";

type CouncilScrollRefs = {
  rootRef: RefObject<HTMLElement | null>;
  shellRef: RefObject<HTMLDivElement | null>;
  stageRef: RefObject<HTMLDivElement | null>;
  sceneRefs: RefObject<Array<HTMLElement | null>>;
  progressRef: RefObject<HTMLSpanElement | null>;
  currentRef: RefObject<HTMLSpanElement | null>;
};

type PairMetric = {
  card: HTMLElement;
  j: number;
  h: number;
  left: number;
  right: number;
  below: number;
  above: number;
};

const clamp = (value: number, min = 0, max = 1) =>
  Math.max(min, Math.min(max, value));
const smooth = (value: number) => {
  const progress = clamp(value);
  return progress * progress * (3 - 2 * progress);
};
const pairMotions = new Set(["sides", "sweep", "up", "center"]);

export function useCouncilScroll({
  rootRef,
  shellRef,
  stageRef,
  sceneRefs,
  progressRef,
  currentRef,
}: CouncilScrollRefs) {
  useLayoutEffect(() => {
    const rootElement = rootRef.current;
    const shellElement = shellRef.current;
    const stageElement = stageRef.current;
    if (!rootElement || !shellElement || !stageElement) return;
    const root = rootElement;
    const shell = shellElement;
    const stage = stageElement;

    const scenes = sceneRefs.current.filter(
      (scene): scene is HTMLElement => scene !== null,
    );
    if (scenes.length === 0) return;

    const desktop = window.matchMedia("(min-width:1000px) and (min-height:700px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pairMetrics = new Map<HTMLElement, PairMetric[]>();
    let context: gsap.Context | null = null;
    let timeline: gsap.core.Timeline | null = null;
    let updateFrame = 0;
    let buildFrame = 0;
    let travel = 0;
    let navbarOffset = 0;
    let native = false;
    let flow = false;
    let lastIndex = -1;
    let disposed = false;
    let resizeObserver: ResizeObserver | null = null;
    let resizeAnchor: number | null = null;

    const viewportHeight = () =>
      window.visualViewport?.height ?? window.innerHeight;

    function measureNavbar() {
      // The navbar morphs while scrolling. Its animated rectangle is not a
      // layout input: reserve the stable CSS clearance for every chapter.
      const fallback = Number.parseFloat(
        getComputedStyle(root).getPropertyValue("--nav-h"),
      );
      navbarOffset = Number.isFinite(fallback) ? fallback : 88;
      root.style.setProperty("--ec-nav", `${navbarOffset}px`);
    }

    function clearInlineStyles() {
      for (const scene of scenes) {
        scene.style.removeProperty("opacity");
        scene.style.removeProperty("visibility");
        scene.style.removeProperty("z-index");
        scene.style.removeProperty("height");
        scene.style.removeProperty("position");
        scene.style.removeProperty("top");
        scene.style.removeProperty("transform");
        const role = scene.querySelector<HTMLElement>(".ec-role");
        role?.style.removeProperty("transform");
        role?.style.removeProperty("opacity");
        for (const card of scene.querySelectorAll<HTMLElement>(".ec-card")) {
          card.style.removeProperty("transform");
          card.style.removeProperty("opacity");
          card.style.removeProperty("z-index");
        }
        const wrapper = scene.parentElement;
        if (wrapper?.classList.contains("ec-mobile-sweep")) {
          wrapper.classList.remove("ec-mobile-sweep-active");
          wrapper.style.removeProperty("height");
        }
      }
      progressRef.current?.style.removeProperty("transform");
      if (currentRef.current) currentRef.current.textContent = "01 / 07";
    }

    function clearAnimation() {
      if (updateFrame) window.cancelAnimationFrame(updateFrame);
      if (buildFrame) window.cancelAnimationFrame(buildFrame);
      updateFrame = 0;
      buildFrame = 0;
      context?.revert();
      context = null;
      timeline = null;
      root.classList.remove("ec-enhanced");
      root.style.removeProperty("--ec-stage-height");
      root.style.removeProperty("--ec-travel");
      root.style.removeProperty("--ec-nav");
      pairMetrics.clear();
      clearInlineStyles();
      travel = 0;
      native = false;
      flow = false;
      lastIndex = -1;
    }

    function measurePair(scene: HTMLElement) {
      const sceneRect = scene.getBoundingClientRect();
      const cards = [...scene.querySelectorAll<HTMLElement>(".ec-card")];
      pairMetrics.set(
        scene,
        cards.map((card, j) => {
          const rect = card.getBoundingClientRect();
          const pad = Math.max(40, rect.width * 0.25);
          const verticalPad = Math.max(40, rect.height * 0.15);
          return {
            card,
            j,
            h: rect.height,
            left: sceneRect.left - rect.right - pad,
            right: sceneRect.right - rect.left + pad,
            below: sceneRect.bottom - rect.top + verticalPad,
            above: sceneRect.top - rect.bottom - verticalPad,
          };
        }),
      );
    }

    function paintPair(scene: HTMLElement, phase: number) {
      const metrics = pairMetrics.get(scene);
      if (!metrics) return;

      const progress = clamp(phase);
      const entry = smooth((progress - 0.04) / 0.36);
      const exit = smooth((progress - 0.54) / 0.43);
      for (const { card, j, h, left, right, below, above } of metrics) {
        const motion = scene.dataset.motion;
        let x = 0;
        let y = 0;
        let rotation = 0;
        let scale = 1;

        if (motion === "center") {
          const enter = smooth(progress / 0.38);
          const leave = smooth((progress - 0.62) / 0.36);
          card.style.transform = `translate3d(0,0,0) scale(${0.65 + 0.35 * enter - 0.28 * leave})`;
          card.style.opacity = String(enter * (1 - leave));
          continue;
        }

        if (motion === "up") {
          const enter = smooth((progress - 0.025 - j * 0.045) / 0.32);
          const leave = smooth((progress - 0.54 - j * 0.045) / 0.34);
          y = below * (1 - enter) + above * leave;
          scale = 1 - 0.045 * (1 - enter) - 0.045 * leave;
        } else {
          const single = motion === "sweep";
          const rightward = scene.dataset.direction === "right";
          const from = single
            ? rightward
              ? left
              : right
            : j === 0
              ? left
              : right;
          const to = single
            ? rightward
              ? right
              : left
            : from;
          const sign = single ? (rightward ? -1 : 1) : j === 0 ? -1 : 1;
          x = from * (1 - entry) + to * exit;
          y = Math.min(22, h * 0.045) * Math.sin(Math.PI * exit);
          rotation =
            sign * 7 * (1 - entry) +
            (single ? -sign : sign) * 7 * exit;
          scale = 1 - 0.07 * (1 - entry) - 0.07 * exit;
        }

        card.style.zIndex = j === 0 ? "3" : "2";
        card.style.transform = `translate3d(${x}px,${y}px,0) rotate(${rotation}deg) scale(${scale})`;
        card.style.opacity = "1";
      }
    }

    function drawNative(progress: number) {
      const chapterProgress = clamp(progress) * scenes.length;
      const index = Math.min(scenes.length - 1, Math.floor(chapterProgress));
      const phase = chapterProgress - index;
      const easeOut = (value: number) => 1 - Math.pow(1 - clamp(value), 3);

      scenes.forEach((scene, sceneIndex) => {
        const active = sceneIndex === index;
        const previous = sceneIndex === index - 1 && phase < 0.18;
        const opacity = active
          ? index === 0
            ? 1
            : clamp(phase / 0.18)
          : previous
            ? 1 - clamp(phase / 0.18)
            : 0;
        scene.style.opacity = String(opacity);
        scene.style.visibility = opacity > 0 ? "visible" : "hidden";
        scene.style.zIndex = active ? "3" : "2";

        if (pairMotions.has(scene.dataset.motion ?? "")) {
          paintPair(scene, active ? phase : sceneIndex < index ? 1 : 0);
          return;
        }
        if (!active) return;

        const cards = [...scene.querySelectorAll<HTMLElement>(".ec-card")];
        const motion = scene.dataset.motion;
        cards.forEach((card, cardIndex) => {
          const entry = easeOut((phase - 0.03 - cardIndex * 0.06) / 0.55);
          let x = 0;
          let y = 0;
          let rotation = 0;
          let scale = 1;
          let cardOpacity = 1;
          if (motion === "zoom") {
            scale = 0.72 + 0.28 * easeOut(phase / 0.55);
            y = 30 * (1 - entry);
            cardOpacity = 0.65 + 0.35 * entry;
          } else if (motion === "sides") {
            x =
              (cardIndex === 0 ? -1 : 1) *
              Math.min(window.innerWidth * 0.42, 490) *
              (1 - entry);
            rotation = (cardIndex === 0 ? -8 : 8) * (1 - entry);
            cardOpacity = entry;
          } else if (motion === "sweep") {
            const shift = Math.min(window.innerWidth * 0.27, 340);
            const enter = easeOut(phase / 0.39);
            const leave = easeOut((phase - 0.49) / 0.45);
            x = shift * (1 - enter - leave);
            rotation = 7 * (1 - enter) - 6 * leave;
            cardOpacity = 0.7 + 0.3 * enter;
          } else {
            y = Math.min(stage.clientHeight * 0.64, 430) * (1 - entry);
            cardOpacity = entry;
          }
          card.style.transform = `translate3d(${x}px,${y}px,0) rotate(${rotation}deg) scale(${scale})`;
          card.style.opacity = String(cardOpacity);
        });
      });
    }

    function drawFlow() {
      const height = viewportHeight();
      const width = window.innerWidth;
      const easeOut = (value: number) => 1 - Math.pow(1 - clamp(value), 3);

      for (const scene of scenes) {
        const sceneRect = scene.getBoundingClientRect();
        const grid = scene.querySelector<HTMLElement>(".ec-cards");
        if (!grid) continue;

        if (pairMotions.has(scene.dataset.motion ?? "")) {
          const wrapper = scene.parentElement;
          const activeSweep =
            wrapper?.classList.contains("ec-mobile-sweep-active") ?? false;
          const distance = Math.max(
            1,
            (wrapper?.offsetHeight ?? 0) - scene.offsetHeight,
          );
          const phase = activeSweep
            ? clamp((navbarOffset - (wrapper?.getBoundingClientRect().top ?? 0)) / distance)
            : clamp((height - sceneRect.top) / (height + sceneRect.height));
          paintPair(scene, phase);
          continue;
        }

        if (sceneRect.bottom < -height * 0.25 || sceneRect.top > height * 1.35) {
          continue;
        }

        const gridRect = grid.getBoundingClientRect();
        const motion = scene.dataset.motion;
        [...grid.children].forEach((child, cardIndex) => {
          if (!(child instanceof HTMLElement)) return;
          const top = gridRect.top + child.offsetTop;
          const progress = easeOut(
            (height * 0.99 - top) / Math.max(120, height * 0.49),
          );
          let x = 0;
          let y = 0;
          let rotation = 0;
          let scale = 1;

          if (motion === "zoom") {
            scale = 0.72 + 0.28 * progress;
            y = 30 * (1 - progress);
          } else if (motion === "sides") {
            x =
              (cardIndex === 0 ? -1 : 1) *
              Math.min(width * 0.37, 490) *
              (1 - progress);
            rotation = (cardIndex === 0 ? -8 : 8) * (1 - progress);
          } else if (motion === "sweep") {
            const shift = Math.min(width * 0.23, 300);
            const exit = easeOut(
              (-sceneRect.top - height * 0.13) /
                Math.max(100, sceneRect.height * 0.45),
            );
            x = shift * (1 - progress - exit);
            rotation = 7 * (1 - progress) - 6 * exit;
          } else {
            y = Math.min(height * 0.4, 340) * (1 - progress);
          }

          child.style.transform = `translate3d(${x}px,${y}px,0) rotate(${rotation}deg) scale(${scale})`;
          child.style.opacity = String(0.42 + 0.58 * progress);
        });
      }
    }

    function prepareMobileSweeps() {
      const height = Math.max(1, viewportHeight() - navbarOffset);
      for (const scene of scenes) {
        if (!pairMotions.has(scene.dataset.motion ?? "")) continue;
        const wrapper = scene.parentElement;
        if (!wrapper?.classList.contains("ec-mobile-sweep")) continue;
        if (scene.offsetHeight > height + 1) {
          measurePair(scene);
          continue;
        }
        const distance = Math.round(Math.max(380, height * 0.95));
        wrapper.classList.add("ec-mobile-sweep-active");
        wrapper.style.height = `${height + distance}px`;
        scene.style.height = `${height}px`;
        scene.style.position = "sticky";
        scene.style.top = `${navbarOffset}px`;
        measurePair(scene);
      }
    }

    function update() {
      updateFrame = 0;
      if (disposed || reducedMotion.matches) return;
      if (flow) drawFlow();
      if ((!timeline && !native) || !travel) return;

      const progress = clamp(
        (navbarOffset - shell.getBoundingClientRect().top) / travel,
      );
      if (timeline) {
        timeline.progress(progress);
        const chapterProgress = progress * scenes.length;
        scenes.forEach((scene, index) => {
          if (pairMotions.has(scene.dataset.motion ?? "")) {
            paintPair(scene, clamp(chapterProgress - index));
          }
        });
      } else {
        drawNative(progress);
      }

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }
      const index = Math.min(
        scenes.length - 1,
        Math.floor(progress * scenes.length),
      );
      if (index !== lastIndex && currentRef.current) {
        currentRef.current.textContent = `${String(index + 1).padStart(2, "0")} / ${String(scenes.length).padStart(2, "0")}`;
        lastIndex = index;
      }
    }

    function scheduleUpdate() {
      if (!updateFrame) updateFrame = window.requestAnimationFrame(update);
    }

    function build() {
      clearAnimation();
      measureNavbar();
      if (disposed || reducedMotion.matches) return;
      if (desktop.matches) {
        const height = Math.max(1, viewportHeight() - navbarOffset);
        root.style.setProperty("--ec-stage-height", `${height}px`);
        travel = Math.round(height * 0.83 * scenes.length);
        root.style.setProperty("--ec-travel", `${travel}px`);
        root.classList.add("ec-enhanced");
        scenes
          .filter((scene) => pairMotions.has(scene.dataset.motion ?? ""))
          .forEach(measurePair);

        if (typeof gsap.timeline === "function") {
          context = gsap.context(() => {
            timeline = gsap.timeline({
              paused: true,
              defaults: { overwrite: false },
            });
            scenes.forEach((scene, index) => {
              timeline?.addLabel(`group-${index}-entry`, index);
              timeline?.addLabel(`group-${index}-settle`, index + 0.4);
              timeline?.addLabel(`group-${index}-hold`, index + 0.55);
              timeline?.addLabel(`group-${index}-exit`, index + 0.7);
              const cards = [
                ...scene.querySelectorAll<HTMLElement>(".ec-card"),
              ];
              const role = scene.querySelector<HTMLElement>(".ec-role");
              const motion = scene.dataset.motion;
              gsap.set(scene, {
                autoAlpha: index === 0 ? 1 : 0,
                zIndex: 2,
              });
              if (motion === "zoom") {
                gsap.set(cards, { scale: 0.72, y: 30, opacity: 0.65 });
              } else if (pairMotions.has(motion ?? "")) {
                paintPair(scene, 0);
              } else {
                gsap.set(cards, {
                  y: Math.min(height * 0.64, 430),
                  opacity: 0,
                });
              }

              if (index > 0) {
                timeline?.set(scene, { zIndex: 3 }, index);
                timeline?.to(
                  scene,
                  { autoAlpha: 1, duration: 0.18, ease: "none" },
                  index,
                );
                timeline?.to(
                  scenes[index - 1],
                  { autoAlpha: 0, duration: 0.18, ease: "none" },
                  index,
                );
                timeline?.set(scenes[index - 1], { zIndex: 1 }, index + 0.18);
              }

              if (role) {
                timeline?.fromTo(
                  role,
                  { opacity: index === 0 ? 0.7 : 0.25, scale: 1.045 },
                  {
                    opacity: 1,
                    scale: 1,
                    duration: 0.35,
                    ease: "power2.out",
                    immediateRender: false,
                  },
                  index,
                );
              }

              if (motion === "zoom") {
                timeline?.fromTo(
                  cards,
                  { scale: 0.72, y: 30, opacity: 0.65 },
                  {
                    scale: 1,
                    y: 0,
                    opacity: 1,
                    duration: 0.55,
                    ease: "power3.out",
                    immediateRender: false,
                  },
                  index,
                );
                timeline?.to(cards, {
                  scale: 0.72,
                  y: 0,
                  opacity: 0,
                  duration: 0.28,
                  ease: 'power2.inOut',
                }, index + 0.7);
              } else if (!pairMotions.has(motion ?? "")) {
                timeline?.fromTo(
                  cards,
                  { y: Math.min(height * 0.64, 430), opacity: 0 },
                  {
                    y: 0,
                    opacity: 1,
                    stagger: 0.085,
                    duration: 0.43,
                    ease: "power3.out",
                    immediateRender: false,
                  },
                  index + 0.03,
                );
              }
            });
            timeline?.to({}, { duration: scenes.length }, 0);
          }, root);
          native = !timeline;
        } else {
          native = true;
        }
      } else {
        flow = true;
        prepareMobileSweeps();
      }
      scheduleUpdate();
    }

    function scheduleBuild() {
      if (disposed || buildFrame) return;
      if (
        resizeAnchor === null &&
        root.classList.contains("ec-enhanced") &&
        travel > 0
      ) {
        resizeAnchor = clamp(
          (navbarOffset - shell.getBoundingClientRect().top) / travel,
        );
      }
      buildFrame = window.requestAnimationFrame(() => {
        buildFrame = 0;
        build();
        if (
          resizeAnchor !== null &&
          root.classList.contains("ec-enhanced") &&
          travel > 0
        ) {
          const top = shell.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({
            top: top + navbarOffset - resizeAnchor * travel,
            behavior: "instant",
          });
        }
        resizeAnchor = null;
        scheduleUpdate();
      });
    }
    const onMediaChange = () => scheduleBuild();
    const onVisibilityChange = () => {
      if (!document.hidden) scheduleUpdate();
    };

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleBuild, { passive: true });
    window.addEventListener("orientationchange", scheduleBuild, {
      passive: true,
    });
    document.addEventListener("fullscreenchange", scheduleBuild);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.visualViewport?.addEventListener("resize", scheduleBuild, {
      passive: true,
    });
    desktop.addEventListener("change", onMediaChange);
    reducedMotion.addEventListener("change", onMediaChange);

    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(scheduleBuild);
      const intro = root.querySelector<HTMLElement>(".ec-intro");
      if (intro) resizeObserver.observe(intro);
    }
    const onFontsReady = () => {
      if (!disposed) scheduleBuild();
    };
    void document.fonts?.ready.then(onFontsReady);

    build();
    return () => {
      disposed = true;
      clearAnimation();
      resizeAnchor = null;
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleBuild);
      window.removeEventListener("orientationchange", scheduleBuild);
      document.removeEventListener("fullscreenchange", scheduleBuild);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.visualViewport?.removeEventListener("resize", scheduleBuild);
      desktop.removeEventListener("change", onMediaChange);
      reducedMotion.removeEventListener("change", onMediaChange);
    };
  }, [rootRef, shellRef, stageRef, sceneRefs, progressRef, currentRef]);
}
