"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { gsap } from "gsap";

type VolunteerCarouselRefs = {
  galleryRef: RefObject<HTMLDivElement | null>;
  columnCount: number;
  initialColumn: number;
};

type DragState = {
  id: number;
  x: number;
  y: number;
  p: number;
  lastX: number;
  time: number;
  active: boolean;
};

const mod = (value: number, length: number) =>
  ((value % length) + length) % length;
const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

export function useVolunteerCarousel({
  galleryRef,
  columnCount,
  initialColumn,
}: VolunteerCarouselRefs) {
  const [playing, setPlaying] = useState(true);
  const playingRef = useRef(true);
  const controlsRef = useRef<{
    move: (amount: number) => void;
    wake: () => void;
    sleep: () => void;
  } | null>(null);

  useEffect(() => {
    const galleryElement = galleryRef.current;
    if (!galleryElement || columnCount === 0) return;
    const gallery = galleryElement;

    const columns = [
      ...gallery.querySelectorAll<HTMLDivElement>(".ec-vol-column"),
    ];
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    const model = { p: initialColumn };
    let step = 1;
    let width = 1;
    let view = 1;
    let visible = false;
    let hover = false;
    let focused = false;
    let drag: DragState | null = null;
    let velocity = 0;
    let last = 0;
    let attached = false;
    let direction = 1;
    let holdUntil = 0;
    let openingTimer = 0;
    let tween: gsap.core.Tween | null = null;
    let reducedStateFrame = 0;
    let resizeObserver: ResizeObserver | null = null;
    let intersectionObserver: IntersectionObserver | null = null;

    function render() {
      const motion = !reducedMotion.matches;
      for (let index = 0; index < columnCount; index += 1) {
        const column = columns[index];
        if (!column) continue;
        const relative =
          mod(index - model.p + columnCount / 2, columnCount) -
          columnCount / 2;
        const x = relative * step;
        const curve = clamp(Math.abs(x) / (view * 0.5), 0, 1);
        const depth = motion ? -curve * curve * 100 : 0;
        const rotation = motion ? -Math.sign(x) * curve * 21 : 0;
        const scale = motion ? 1 - 0.1 * curve : 1;
        column.style.transform = `translate3d(${x - width / 2}px,0,${depth}px) rotateY(${rotation}deg) scale(${scale})`;
        column.style.visibility =
          Math.abs(x) > view / 2 + width * 1.25 ? "hidden" : "visible";
      }
    }

    function measure() {
      view = gallery.clientWidth;
      if (!view) return;
      const perView =
        view > 1100 ? 7.4 : view > 700 ? 5.4 : view > 480 ? 4.2 : 2.75;
      const gap = view < 500 ? 9 : 14;
      width = Math.max(55, (view - gap * (perView - 1)) / perView);
      step = width + gap;
      gallery.style.setProperty("--ec-vol-width", `${width}px`);
      gallery.style.setProperty("--ec-vol-gap", `${gap}px`);
      gallery.style.height = `${width * 1.25 * 3 + gap * 2 + 12}px`;
      for (const column of columns) {
        if (column) column.style.top = "6px";
      }
      render();
    }

    function stopTween() {
      tween?.kill();
      tween = null;
    }

    function autoplay() {
      return (
        visible &&
        playingRef.current &&
        !hover &&
        !focused &&
        !drag &&
        !tween &&
        !reducedMotion.matches &&
        performance.now() > holdUntil &&
        !document.hidden
      );
    }

    function shouldTick() {
      return (
        visible &&
        !document.hidden &&
        (Boolean(tween) || autoplay())
      );
    }

    function sleep() {
      if (!attached) return;
      attached = false;
      last = 0;
      gsap.ticker.remove(tick);
    }

    function tick() {
      const now = performance.now();
      const delta = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (autoplay()) {
        model.p += direction * delta * 0.28;
        render();
      }
      if (!shouldTick()) sleep();
    }

    function wake() {
      if (attached || !shouldTick()) return;
      attached = true;
      last = 0;
      gsap.ticker.add(tick);
    }

    function animateTo(target: number, duration = 0.65) {
      stopTween();
      holdUntil = performance.now() + 1400;
      if (reducedMotion.matches) {
        model.p = target;
        render();
        return;
      }
      tween = gsap.to(model, {
        p: target,
        duration,
        ease: "power3.out",
        overwrite: true,
        onUpdate: render,
        onComplete: () => {
          tween = null;
          wake();
        },
      });
    }

    function move(amount: number) {
      direction = Math.sign(amount) || direction;
      animateTo(Math.round(model.p) + amount);
    }

    function endDrag(pointerId: number, cancelled = false) {
      if (!drag || drag.id !== pointerId) return;
      const active = drag.active;
      const speed =
        performance.now() - drag.time > 120 ? 0 : velocity;
      drag = null;
      gallery.classList.remove("ec-dragging");
      if (gallery.hasPointerCapture(pointerId)) {
        gallery.releasePointerCapture(pointerId);
      }
      if (active && !cancelled) {
        const impulse = clamp(speed * 260, -2.5, 2.5);
        if (Math.abs(impulse) > 0.03) direction = Math.sign(impulse);
        animateTo(Math.round(model.p + impulse), 0.7);
      } else {
        wake();
      }
    }

    function onPointerDown(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0) return;
      stopTween();
      drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        p: model.p,
        lastX: event.clientX,
        time: performance.now(),
        active: false,
      };
      velocity = 0;
    }

    function onPointerMove(event: PointerEvent) {
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!drag.active) {
        if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
          drag = null;
          wake();
          return;
        }
        if (Math.abs(dx) < 6) return;
        drag.active = true;
        gallery.setPointerCapture(event.pointerId);
        gallery.classList.add("ec-dragging");
      }

      event.preventDefault();
      const now = performance.now();
      const elapsed = now - drag.time;
      if (elapsed > 0) {
        velocity =
          0.7 * velocity +
          0.3 * (-(event.clientX - drag.lastX) / step / elapsed);
      }
      drag.lastX = event.clientX;
      drag.time = now;
      model.p = drag.p - dx / step;
      render();
    }

    function onPointerUp(event: PointerEvent) {
      endDrag(event.pointerId);
    }

    function onPointerCancel(event: PointerEvent) {
      endDrag(event.pointerId, true);
    }

    function onWheel(event: WheelEvent) {
      const delta = event.shiftKey ? event.deltaY : event.deltaX;
      if (!event.shiftKey && Math.abs(delta) < Math.abs(event.deltaY)) return;
      if (!delta) return;
      event.preventDefault();
      stopTween();
      const unit =
        event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? view : 1;
      model.p += (delta * unit) / step;
      direction = Math.sign(delta);
      holdUntil = performance.now() + 1400;
      render();
      wake();
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
    }

    function onPointerEnter(event: PointerEvent) {
      if (event.pointerType === "mouse") hover = true;
    }

    function onPointerLeave() {
      hover = false;
      wake();
    }

    function onFocusIn() {
      focused = true;
    }

    function onFocusOut(event: FocusEvent) {
      if (
        event.relatedTarget instanceof Node &&
        gallery.contains(event.relatedTarget)
      ) {
        return;
      }
      focused = false;
      wake();
    }

    function onVisibilityChange() {
      if (document.hidden) sleep();
      else wake();
    }

    function scheduleReducedState() {
      if (reducedStateFrame) {
        window.cancelAnimationFrame(reducedStateFrame);
      }
      reducedStateFrame = window.requestAnimationFrame(() => {
        reducedStateFrame = 0;
        setPlaying(false);
      });
    }

    function onReducedMotionChange() {
      if (reducedMotion.matches) {
        playingRef.current = false;
        scheduleReducedState();
        stopTween();
        sleep();
      }
      render();
      wake();
    }

    function onWindowPointerUp(event: PointerEvent) {
      endDrag(event.pointerId);
    }

    controlsRef.current = { move, wake, sleep };
    if (reducedMotion.matches) {
      playingRef.current = false;
      scheduleReducedState();
    }
    gallery.addEventListener("pointerdown", onPointerDown);
    gallery.addEventListener("pointermove", onPointerMove);
    gallery.addEventListener("pointerup", onPointerUp);
    gallery.addEventListener("pointercancel", onPointerCancel);
    gallery.addEventListener("lostpointercapture", onPointerCancel);
    gallery.addEventListener("pointerenter", onPointerEnter);
    gallery.addEventListener("pointerleave", onPointerLeave);
    gallery.addEventListener("focusin", onFocusIn);
    gallery.addEventListener("focusout", onFocusOut);
    gallery.addEventListener("wheel", onWheel, { passive: false });
    gallery.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerup", onWindowPointerUp);
    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("orientationchange", measure, { passive: true });
    document.addEventListener("fullscreenchange", measure);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.visualViewport?.addEventListener("resize", measure, {
      passive: true,
    });
    reducedMotion.addEventListener("change", onReducedMotionChange);

    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(gallery);
    }
    if ("IntersectionObserver" in window) {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entering = !visible && Boolean(entries[0]?.isIntersecting);
          visible = entries[0]?.isIntersecting ?? false;
          if (entering) {
            // Always show the same opening frame before resuming the carousel.
            stopTween();
            model.p = initialColumn;
            velocity = 0;
            direction = 1;
            holdUntil = performance.now() + 2200;
            render();
            window.clearTimeout(openingTimer);
            openingTimer = window.setTimeout(wake, 2250);
          }
          if (visible) wake();
          else {
            window.clearTimeout(openingTimer);
            sleep();
          }
        },
        { threshold: 0.01 },
      );
      intersectionObserver.observe(gallery);
    } else {
      visible = true;
    }

    measure();
    wake();

    return () => {
      window.clearTimeout(openingTimer);
      if (reducedStateFrame) {
        window.cancelAnimationFrame(reducedStateFrame);
        reducedStateFrame = 0;
      }
      stopTween();
      sleep();
      if (drag && gallery.hasPointerCapture(drag.id)) {
        gallery.releasePointerCapture(drag.id);
      }
      drag = null;
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      gallery.classList.remove("ec-dragging");
      gallery.style.removeProperty("--ec-vol-width");
      gallery.style.removeProperty("--ec-vol-gap");
      gallery.style.removeProperty("height");
      for (const column of columns) {
        column?.style.removeProperty("top");
        column?.style.removeProperty("visibility");
        column?.style.removeProperty("transform");
      }
      gallery.removeEventListener("pointerdown", onPointerDown);
      gallery.removeEventListener("pointermove", onPointerMove);
      gallery.removeEventListener("pointerup", onPointerUp);
      gallery.removeEventListener("pointercancel", onPointerCancel);
      gallery.removeEventListener("lostpointercapture", onPointerCancel);
      gallery.removeEventListener("pointerenter", onPointerEnter);
      gallery.removeEventListener("pointerleave", onPointerLeave);
      gallery.removeEventListener("focusin", onFocusIn);
      gallery.removeEventListener("focusout", onFocusOut);
      gallery.removeEventListener("wheel", onWheel);
      gallery.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerup", onWindowPointerUp);
      window.removeEventListener("resize", measure);
      window.removeEventListener("orientationchange", measure);
      document.removeEventListener("fullscreenchange", measure);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.visualViewport?.removeEventListener("resize", measure);
      reducedMotion.removeEventListener("change", onReducedMotionChange);
      controlsRef.current = null;
    };
  }, [galleryRef, columnCount, initialColumn]);

  const previous = useCallback(() => {
    controlsRef.current?.move(-1);
  }, []);
  const next = useCallback(() => {
    controlsRef.current?.move(1);
  }, []);
  const togglePlaying = useCallback(() => {
    const nextPlaying = !playingRef.current;
    playingRef.current = nextPlaying;
    setPlaying(nextPlaying);
    if (nextPlaying) controlsRef.current?.wake();
    else controlsRef.current?.sleep();
  }, []);

  return { playing, previous, next, togglePlaying };
}
