"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";

gsap.registerPlugin(ScrollTrigger);

export function FooterSection() {
  const footerRef = useRef<HTMLElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const isEventsPage = usePathname() === "/events";

  useLayoutEffect(() => {
    const footer = footerRef.current;
    const spacer = spacerRef.current;
    const main = document.getElementById("website-main");
    if (!footer || !spacer || !main || !("ResizeObserver" in window)) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let context: gsap.Context | undefined;
    let curtainEnabled = false;
    let measuredHeight = 0;
    let disposed = false;

    const revertAnimation = () => {
      context?.revert();
      context = undefined;
      curtainEnabled = false;
    };

    const disableCurtain = () => {
      const needsRefresh =
        curtainEnabled || !spacer.hidden || measuredHeight > 0;
      revertAnimation();
      footer.classList.remove("footer-curtain-active");
      footer.style.removeProperty('--footer-height');
      spacer.hidden = true;
      spacer.style.removeProperty("height");
      measuredHeight = 0;
      if (needsRefresh) ScrollTrigger.refresh();
    };

    const measure = () => {
      if (disposed) return;

      const height = Math.ceil(footer.getBoundingClientRect().height);
      if (reducedMotion.matches || height <= 0 || height > window.innerHeight) {
        disableCurtain();
        return;
      }

      const heightChanged = height !== measuredHeight;
      if (heightChanged) {
        measuredHeight = height;
        spacer.style.height = `${height}px`;
        footer.style.setProperty('--footer-height', `${height}px`);
      }

      spacer.hidden = false;
      if (!curtainEnabled) {
        footer.classList.add("footer-curtain-active");
        curtainEnabled = true;
        context = gsap.context(() => {
          const columns = Array.from(
            footer.querySelectorAll<HTMLElement>(".ft-brand, .ft-links > div"),
          );
          const logo = footer.querySelector<HTMLElement>(".ft-logo");
          const staggerTargets = logo ? [...columns, logo] : columns;
          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: spacer,
              start: "top bottom",
              end: "bottom bottom",
              scrub: 0.6,
            },
          });

          timeline.fromTo(
            footer.querySelector(".ft-inner"),
            { yPercent: -25 },
            { yPercent: 0, ease: "none" },
            0,
          );
          timeline.fromTo(
            staggerTargets,
            { y: 40, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.08, ease: "none" },
            0,
          );
        }, footer);
        ScrollTrigger.refresh();
      } else if (heightChanged) {
        ScrollTrigger.refresh();
      }
    };

    const observer = new ResizeObserver(measure);
    observer.observe(footer);
    observer.observe(main);
    window.addEventListener("resize", measure, { passive: true });
    reducedMotion.addEventListener("change", measure);
    measure();

    return () => {
      disposed = true;
      observer.disconnect();
      window.removeEventListener("resize", measure);
      reducedMotion.removeEventListener("change", measure);
      revertAnimation();
      footer.classList.remove("footer-curtain-active");
      footer.style.removeProperty('--footer-height');
      spacer.hidden = true;
      spacer.style.removeProperty("height");
      ScrollTrigger.refresh();
    };
  }, [isEventsPage]);

  return (
    <>
      <div id="footer-spacer" aria-hidden="true" hidden ref={spacerRef} />
      <footer
        id="sece-footer"
        aria-label="Institutional footer"
        ref={footerRef}
      >
        <div className="ft-inner">
          <div className="ft-top">
            <div className="ft-brand">
              <a href="/#hero" className="ft-logo">
                <img
                  src="/images/a4c6cb95f2a6f5cb6817.webp"
                  alt=""
                  width={60}
                  height={60}
                />
                <span>
                  <strong>SECE</strong>
                  <small>BPUT, Rourkela</small>
                </span>
              </a>
              <p>Society of Electronics &amp; Communication Engineering</p>
              <p className="ft-muted">
                A community for practical learning, research and innovation.
              </p>
            </div>
            <div className="ft-links">
              <div>
                <h3>Explore</h3>
                <a href="/#vision">Our vision</a>
                <a href="/#research">Research &amp; innovation</a>
                <a href="/#projects">Student projects</a>
                <a href="/#communities">Communities</a>
              </div>
              <div>
                <h3>Discover</h3>
                <a href="/events">Events &amp; workshops</a>
                <a href="/#achievements">Achievements</a>
                <a href="/#sece-team">Council &amp; faculty</a>
                <a href="/#workspaces">Digital workspaces</a>
                <a href="/batches">Student batches</a>
                <a href="/council/software-head">Council demo ↗</a>
              </div>
              <div>
                <h3>Portal access</h3>
                <a href="/login">Students ↗</a>
                {isEventsPage ? (
                  <>
                    <a href="/#workspaces">Faculty ↗</a>
                    <a href="/council/software-head">Executive Council ↗</a>
                  </>
                ) : (
                  <>
                    <button data-ws-open={1}>Faculty ↗</button>
                    <button data-ws-open={2}>Executive Council ↗</button>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="ft-word-wrap" aria-hidden="true">
            <div className="ft-word" aria-label="SECE.">
              SECE
              <span className="ft-dot" aria-hidden="true" />
            </div>
          </div>
          <div className="ft-bottom">
            <span>© 2026 SECE · BPUT, Rourkela</span>
            <span>Website design preview</span>
            <a className="ft-back" href="/#hero">
              Back to top <span aria-hidden="true">↑</span>
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
