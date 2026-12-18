"use client";

import Image from "next/image";

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent } from "react";
import { gsap } from "gsap";
import { scrollWebsiteTo } from '../scroll-engine';
import {
  Building2,
  CalendarDays,
  Eye,
  FolderKanban,
  GraduationCap,
  House,
  LaptopMinimal,
  MapPin,
  Trophy,
  UsersRound,
} from "lucide-react";
import "./navigation.css";
import { usePathname, useRouter } from "next/navigation";

const MOBILE_NAV_QUERY = "(max-width: 950px)";
const MOBILE_NAV_SCALE = 0.7;

const links = [
  { label: "Home", mobileLabel: "Home", href: "/#hero", Icon: House },
  { label: "About & vision", mobileLabel: "About & Vision", href: "/#vision-shell", Icon: Eye },
  { label: "Student projects", mobileLabel: "Projects", href: "/#projects", Icon: FolderKanban },
  { label: "Clubs & communities", mobileLabel: "Communities", href: "/#communities", Icon: UsersRound },
  { label: "Events & workshops", mobileLabel: "Events", href: "/events", Icon: CalendarDays },
  { label: "Student achievements", mobileLabel: "Achievements", href: "/#achievements", Icon: Trophy },
  { label: "Student batches", mobileLabel: "Student Batches", href: "/batches", Icon: GraduationCap },
  { label: "Find Us", mobileLabel: "Find Us", href: "/#find-us", Icon: MapPin },
  { label: "Council & faculty", mobileLabel: "Council & Faculty", href: "/#sece-team", Icon: Building2 },
  { label: "Digital workspaces", mobileLabel: "Digital Workspaces", href: "/#workspaces", Icon: LaptopMinimal },
] as const;

function routeHref(href: string, pathname: string) {
  return pathname === "/" && href.startsWith("/#") ? href.slice(1) : href;
}

export function WebsiteNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mobileCta, setMobileCta] = useState(false);
  const [currentHash, setCurrentHash] = useState("");
  const navRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLAnchorElement>(null);
  const portalArrowRef = useRef<HTMLSpanElement>(null);
  const portalSweepRef = useRef<HTMLSpanElement>(null);
  const exploreRef = useRef<HTMLAnchorElement>(null);
  const exploreTextRef = useRef<HTMLElement>(null);
  const exploreArrowRef = useRef<HTMLSpanElement>(null);
  const shouldScrollHome = useRef(false);
  const releaseScrollLockRef = useRef<((restoreScroll?: boolean) => void) | null>(null);

  useEffect(() => {
    const breakpoint = matchMedia(MOBILE_NAV_QUERY);
    const updateCta = () => setMobileCta(breakpoint.matches);
    updateCta();
    breakpoint.addEventListener("change", updateCta);
    return () => breakpoint.removeEventListener("change", updateCta);
  }, []);

  useEffect(() => {
    const updateHash = () => setCurrentHash(window.location.hash);
    updateHash();
    window.addEventListener("hashchange", updateHash);
    window.addEventListener("popstate", updateHash);
    return () => {
      window.removeEventListener("hashchange", updateHash);
      window.removeEventListener("popstate", updateHash);
    };
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        navRef.current?.querySelector<HTMLButtonElement>(".sn-menu")?.focus();
      }
    };
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !navRef.current?.contains(event.target) &&
        !panelRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOnOutsideClick);
    };
  }, [open]);

  useEffect(() => {
    if (!open || !mobileCta) return;

    const body = document.body;
    const root = document.documentElement;
    const scrollY = window.scrollY;
    const previousBodyStyles = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
    };
    const previousRootOverflow = root.style.overflow;
    let locked = true;
    const unlock = (restoreScroll = true) => {
      if (!locked) return;
      locked = false;
      body.style.position = previousBodyStyles.position;
      body.style.top = previousBodyStyles.top;
      body.style.left = previousBodyStyles.left;
      body.style.right = previousBodyStyles.right;
      body.style.width = previousBodyStyles.width;
      body.style.overflow = previousBodyStyles.overflow;
      root.style.overflow = previousRootOverflow;
      if (releaseScrollLockRef.current === unlock) releaseScrollLockRef.current = null;
      if (restoreScroll) window.scrollTo({ top: scrollY, behavior: "instant" });
    };

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
    root.style.overflow = "hidden";
    releaseScrollLockRef.current = unlock;

    return unlock;
  }, [open, mobileCta]);

  useEffect(() => {
    if (pathname !== "/" || !shouldScrollHome.current) return;
    shouldScrollHome.current = false;
    requestAnimationFrame(() => {
      const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
      scrollWebsiteTo(0, reducedMotion);
    });
  }, [pathname]);

  useEffect(() => () => {
    [
      portalRef.current,
      portalArrowRef.current,
      portalSweepRef.current,
      exploreRef.current,
      exploreTextRef.current,
      exploreArrowRef.current,
    ].forEach((target) => {
      if (target) gsap.killTweensOf(target);
    });
  }, []);

  const animatePortalHover = (hovered: boolean) => {
    const button = portalRef.current;
    const arrow = portalArrowRef.current;
    const sweep = portalSweepRef.current;
    if (!button || !arrow || !sweep || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.to(button, {
      scale: hovered ? 1.035 : 1,
      boxShadow: hovered ? "0 8px 24px rgba(0, 113, 227, 0.28)" : "0 0 0 rgba(0, 113, 227, 0)",
      duration: 0.3,
      ease: "power3.out",
      overwrite: "auto",
    });
    gsap.to(arrow, {
      x: hovered ? 1 : 0,
      y: hovered ? -3 : 0,
      duration: 0.3,
      ease: "power3.out",
      overwrite: "auto",
    });
    if (hovered) {
      gsap.fromTo(
        sweep,
        { xPercent: -140, opacity: 0 },
        {
          xPercent: 240,
          opacity: 0.55,
          duration: 0.3,
          ease: "power3.out",
          overwrite: "auto",
          onComplete: () => {
            gsap.set(sweep, { opacity: 0 });
          },
        },
      );
    } else {
      gsap.to(sweep, { opacity: 0, duration: 0.18, ease: "power3.out", overwrite: "auto" });
    }
  };

  const pressPortal = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (portalRef.current) {
      gsap.to(portalRef.current, { scale: 0.96, duration: 0.12, ease: "power2.out", overwrite: "auto" });
    }
    if (portalArrowRef.current) {
      gsap.to(portalArrowRef.current, { x: -2, y: 1, duration: 0.12, ease: "power2.out", overwrite: "auto" });
    }
  };

  const releasePortal = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hovered = portalRef.current?.matches(":hover, :focus-visible") ?? false;
    if (portalRef.current) {
      gsap.to(portalRef.current, { scale: hovered ? 1.035 : 1, duration: 0.45, ease: "back.out(1.5)", overwrite: "auto" });
    }
    if (portalArrowRef.current) {
      gsap.to(portalArrowRef.current, {
        x: hovered ? 1 : 0,
        y: hovered ? -3 : 0,
        duration: 0.38,
        ease: "back.out(1.5)",
        overwrite: "auto",
      });
    }
  };

  const animateExplore = (active: boolean) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (exploreTextRef.current) {
      gsap.to(exploreTextRef.current, { y: active ? -2 : 0, duration: 0.28, ease: "power3.out", overwrite: "auto" });
    }
    if (exploreArrowRef.current) {
      gsap.to(exploreArrowRef.current, {
        x: active ? 2 : 0,
        y: active ? -2 : 0,
        duration: 0.28,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
  };

  const pressExplore = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cta = exploreRef.current;
    if (cta) gsap.to(cta, { scale: 0.98, duration: 0.12, ease: "power2.out", overwrite: "auto" });
  };

  const releaseExplore = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cta = exploreRef.current;
    if (cta) gsap.to(cta, { scale: 1, duration: 0.38, ease: "back.out(1.5)", overwrite: "auto" });
  };

  const handleExploreKeyDown = (event: ReactKeyboardEvent<HTMLAnchorElement>) => {
    if (event.repeat || (event.key !== "Enter" && event.key !== " ")) return;
    if (event.key === " ") event.preventDefault();
    pressExplore();
  };

  const handleExploreKeyUp = (event: ReactKeyboardEvent<HTMLAnchorElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    releaseExplore();
    if (event.key === " ") event.currentTarget.click();
  };

  const handleExplore = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setOpen(false);

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (pathname === "/") {
        scrollWebsiteTo(0, reducedMotion);
      } else {
        shouldScrollHome.current = true;
        router.push("/#hero", { scroll: false });
      }
  };

  const handlePanelCta = (event: MouseEvent<HTMLAnchorElement>) => {
    if (mobileCta) {
      releaseScrollLockRef.current?.(false);
      setOpen(false);
      return;
    }
    handleExplore(event);
  };

  const handleMobileLinkClick = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (href === "/batches" && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
      event.preventDefault();
      releaseScrollLockRef.current?.(false);
      setOpen(false);
      router.push(href);
      return;
    }
    releaseScrollLockRef.current?.(false);
    setOpen(false);
    if (pathname !== "/" || !href.startsWith("/#")) return;

    event.preventDefault();
    const hash = `#${href.split("#")[1]}`;
    window.history.pushState(null, "", hash);
    setCurrentHash(hash);
    requestAnimationFrame(() => {
      const target = document.getElementById(hash.slice(1));
      if (!target) return;
      const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
      scrollWebsiteTo(target, reducedMotion);
    });
  };

  const transition = useRef<(expanded: boolean) => void>(() => {});
  useEffect(() => {
    const nav = navRef.current!, panel = panelRef.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = matchMedia(MOBILE_NAV_QUERY);
    let scrolling = false, expanded = false, timer: ReturnType<typeof setTimeout>;
    let timeline: gsap.core.Timeline | undefined;
    let naturalWidth = 0;
    let compactWidth = 0;
    let naturalLinkGap = 0;
    const naturalLinkWidths = new Map<HTMLElement, number>();
    const naturalLinkSpacing = new Map<HTMLElement, Pick<CSSStyleDeclaration, "marginLeft" | "marginRight" | "paddingLeft" | "paddingRight">>();
    const measureNaturalWidth = () => {
      nav.dataset.measure = "true";
      const currentWidth = nav.style.width;
      const bar = nav.querySelector<HTMLElement>(".sn-bar");
      const menu = nav.querySelector<HTMLElement>(".sn-menu");
      const linkGroup = nav.querySelector<HTMLElement>(".nh-links");
      const currentBarStyle = bar?.style.cssText;
      const currentMenuStyle = menu?.style.cssText;
      const currentLinkGroupStyle = linkGroup?.style.cssText;
      const currentItemStyles = new Map<HTMLElement, string>();
      const compactable = Array.from(nav.querySelectorAll<HTMLElement>(".nh-links>a:not(.sn-menu)"));
      compactable.forEach((item) => {
        currentItemStyles.set(item, item.style.cssText);
        item.style.cssText = "";
      });
      nav.style.removeProperty("width");
      if (bar) bar.style.cssText = "";
      if (menu) menu.style.cssText = "";
      if (linkGroup) linkGroup.style.cssText = "";
      naturalWidth = nav.querySelector<HTMLElement>(".sn-bar")?.getBoundingClientRect().width || nav.getBoundingClientRect().width;
      naturalLinkWidths.clear();
      naturalLinkSpacing.clear();
      compactable.forEach((item) => {
        naturalLinkWidths.set(item, item.getBoundingClientRect().width);
        const itemStyle = getComputedStyle(item);
        naturalLinkSpacing.set(item, {
          marginLeft: itemStyle.marginLeft,
          marginRight: itemStyle.marginRight,
          paddingLeft: itemStyle.paddingLeft,
          paddingRight: itemStyle.paddingRight,
        });
      });
      const brand = nav.querySelector<HTMLElement>(".nh-brand");
      naturalLinkGap = linkGroup ? Number.parseFloat(getComputedStyle(linkGroup).gap) || 0 : 0;
      compactWidth = Math.ceil(
        (brand?.getBoundingClientRect().width || 0) +
          (menu?.getBoundingClientRect().width || 44) +
          (mobile.matches ? 32 * MOBILE_NAV_SCALE : 32),
      );
      if (currentWidth) nav.style.width = currentWidth;
      if (bar && currentBarStyle !== undefined) bar.style.cssText = currentBarStyle;
      if (menu && currentMenuStyle !== undefined) menu.style.cssText = currentMenuStyle;
      if (linkGroup && currentLinkGroupStyle !== undefined) linkGroup.style.cssText = currentLinkGroupStyle;
      currentItemStyles.forEach((styleText, item) => { item.style.cssText = styleText; });
      delete nav.dataset.measure;
    };
    const render = () => {
      const pill = scrolling && !expanded;
      nav.dataset.state = expanded ? "EXPANDED_MENU" : pill ? "SCROLLING_PILL" : "IDLE_NOTCH";
      timeline?.kill(); panel.inert = !expanded; nav.style.overflow = "visible";
      const maxWidth = mobile.matches
        ? Math.max(0, Math.min(340, document.documentElement.clientWidth - 24))
        : Math.max(0, document.documentElement.clientWidth - 48);
      if (!naturalWidth) measureNaturalWidth();
      const contentWidth = Math.min(
        Math.max(
          naturalWidth * (mobile.matches ? MOBILE_NAV_SCALE : 1),
          mobile.matches ? window.innerWidth * .78 * MOBILE_NAV_SCALE : naturalWidth,
        ),
        maxWidth,
      );
      const width = expanded
        ? Math.min(maxWidth, Math.max(contentWidth, mobile.matches ? document.documentElement.clientWidth * .9 : contentWidth + 80))
        : pill
          ? Math.min(
              maxWidth,
              Math.max(
                compactWidth,
                mobile.matches ? document.documentElement.clientWidth * 0.88 : 188,
              ),
            )
          : contentWidth;
      const duration = reduced.matches ? 0 : mobile.matches ? expanded ? .58 : .42 : pill ? .34 : expanded ? .5 : .42;
      const transitionEase = mobile.matches
        ? expanded
          ? "back.out(1.08)"
          : "back.in(1.04)"
        : "power3.out";
      const bar = nav.querySelector<HTMLElement>(".sn-bar");
      const menu = nav.querySelector<HTMLElement>(".sn-menu");
      const linkGroup = nav.querySelector<HTMLElement>(".nh-links");
      const compactable = Array.from(nav.querySelectorAll<HTMLElement>(".nh-links>a:not(.sn-menu)"));
      const exploreText = panel.querySelector<HTMLElement>(".sn-panel-cta-label");
      timeline = gsap.timeline({ defaults: { duration, ease: transitionEase, overwrite: "auto" } });
      timeline.to(nav, { width, y: pill ? mobile.matches ? 8 : 12 : 0, borderTopLeftRadius: pill ? mobile.matches ? 32 : 32 * MOBILE_NAV_SCALE : mobile.matches && expanded ? 30 : 0, borderTopRightRadius: pill ? mobile.matches ? 32 : 32 * MOBILE_NAV_SCALE : mobile.matches && expanded ? 30 : 0, borderBottomLeftRadius: pill ? mobile.matches ? 32 : 32 * MOBILE_NAV_SCALE : mobile.matches ? expanded ? 30 : 21 : 22, borderBottomRightRadius: pill ? mobile.matches ? 32 : 32 * MOBILE_NAV_SCALE : mobile.matches ? expanded ? 30 : 21 : 22, "--notch-wing": pill || (mobile.matches && expanded) ? 0 : 1 }, 0)
        .to(bar, { height: pill ? mobile.matches ? 56 : 52 : mobile.matches ? 80 * MOBILE_NAV_SCALE : 68, gap: pill ? mobile.matches ? 8 : 6 : mobile.matches ? 8 : 16, paddingLeft: pill ? mobile.matches ? 12 : 8 : mobile.matches ? 12 : 20, paddingRight: pill ? mobile.matches ? 12 : 8 : mobile.matches ? 12 : 20 }, 0)
        .to(linkGroup, { gap: pill ? 0 : naturalLinkGap }, 0)
        .to(menu, { width: pill ? mobile.matches ? 44 : 38 : 44, height: pill ? mobile.matches ? 44 : 38 : 44, borderRadius: pill ? 50 : 0 }, 0)
        .to(panel, { height: expanded ? Math.min(panel.scrollHeight + (mobile.matches ? 8 : 0), innerHeight - 100) : 0, paddingBottom: mobile.matches && expanded ? 8 : 0, opacity: expanded ? 1 : 0 }, 0)
        .fromTo(exploreText, { y: expanded ? 8 : 0, opacity: expanded ? 0 : 1 }, { y: expanded ? 0 : -4, opacity: expanded ? 1 : 0, duration: reduced.matches ? 0 : .28, ease: "power3.out" }, expanded ? .12 : 0);
      if (mobile.matches) {
        const tiles = Array.from(panel.querySelectorAll<HTMLElement>(".sn-mobile-tile"));
        const icons = Array.from(panel.querySelectorAll<HTMLElement>(".sn-mobile-tile-icon"));
        const portal = panel.querySelector<HTMLElement>(".sn-panel-cta");
        const firstStroke = nav.querySelector<SVGLineElement>(".sn-stroke-a");
        const secondStroke = nav.querySelector<SVGLineElement>(".sn-stroke-b");
        const stagger = reduced.matches ? 0 : 0.045;
        const motionDuration = reduced.matches ? 0 : 0.36;

        if (firstStroke && secondStroke) {
          timeline.to(firstStroke, { attr: { x1: expanded ? 8 : 7, y1: expanded ? 8 : 9, x2: expanded ? 16 : 17, y2: expanded ? 16 : 9 }, duration: reduced.matches ? 0 : 0.28 }, 0);
          timeline.to(secondStroke, { attr: { x1: expanded ? 8 : 7, y1: expanded ? 16 : 15, x2: expanded ? 16 : 17, y2: expanded ? 8 : 15 }, duration: reduced.matches ? 0 : 0.28 }, 0);
        }

        if (expanded) {
          timeline.fromTo(
            tiles,
            { autoAlpha: 0, y: 12, scale: 0.92 },
            { autoAlpha: 1, y: 0, scale: 1, duration: motionDuration, stagger, ease: reduced.matches ? "none" : "elastic.out(1,0.7)" },
            0.1,
          );
          timeline.fromTo(
            icons,
            { scale: 0.82 },
            { scale: 1, duration: motionDuration, stagger, ease: reduced.matches ? "none" : "back.out(1.5)" },
            0.12,
          );
          if (portal) {
            timeline.fromTo(
              portal,
              { autoAlpha: 0, y: 10, scale: 0.98 },
              { autoAlpha: 1, y: 0, scale: 1, duration: reduced.matches ? 0 : 0.28, ease: "power3.out" },
              0.1 + (tiles.length - 1) * stagger + motionDuration,
            );
          }
        } else {
          timeline.to(
            tiles,
            { autoAlpha: 0, y: 12, scale: 0.92, duration: reduced.matches ? 0 : 0.22, stagger: { each: reduced.matches ? 0 : 0.018, from: "end" }, ease: "power3.in" },
            0,
          );
          timeline.to(
            icons,
            { scale: 0.82, duration: reduced.matches ? 0 : 0.22, stagger: { each: reduced.matches ? 0 : 0.018, from: "end" }, ease: "power3.in" },
            0,
          );
          if (portal) {
            timeline.to(portal, { autoAlpha: 0, y: 10, scale: 0.98, duration: reduced.matches ? 0 : 0.2, ease: "power3.in" }, 0);
          }
        }
      } else {
        timeline.to(Array.from(panel.querySelectorAll(".sn-panel-links a")), { y: expanded ? 0 : -6, opacity: expanded ? 1 : 0, duration: reduced.matches ? 0 : .24, stagger: reduced.matches ? 0 : expanded ? .035 : 0 }, expanded ? .08 : 0);
      }
      compactable.forEach((element, index) => {
        const spacing = naturalLinkSpacing.get(element);
        timeline?.to(element, {
          width: pill ? 0 : naturalLinkWidths.get(element) || element.scrollWidth,
          autoAlpha: pill ? 0 : 1,
          x: pill ? -8 : 0,
          marginLeft: pill ? 0 : spacing?.marginLeft || "0px",
          marginRight: pill ? 0 : spacing?.marginRight || "0px",
          paddingLeft: pill ? 0 : spacing?.paddingLeft || "0px",
          paddingRight: pill ? 0 : spacing?.paddingRight || "0px",
          duration: pill ? .2 : .26,
          stagger: 0,
        }, pill ? index * .015 : 0);
      });
      timeline.eventCallback("onComplete", () => {
        if (nav.dataset.state === "SCROLLING_PILL") nav.style.overflow = "hidden";
      });
    };
    transition.current = (value) => { expanded = value; render(); };
    const resize = () => { timeline?.kill(); measureNaturalWidth(); render(); };
    const scroll = () => {
      clearTimeout(timer);
      if (!scrolling) { scrolling = true; if (!expanded) render(); }
      timer = setTimeout(() => { scrolling = false; if (!expanded) render(); }, 230);
    };
    render(); window.addEventListener("scroll", scroll, { passive: true }); document.addEventListener("scroll", scroll, { passive: true, capture: true });
    window.addEventListener("resize", resize, { passive: true }); reduced.addEventListener("change", render);
    return () => { clearTimeout(timer); timeline?.kill(); window.removeEventListener("scroll", scroll); document.removeEventListener("scroll", scroll, true); window.removeEventListener("resize", resize); reduced.removeEventListener("change", render); };
  }, []);
  useEffect(() => { transition.current(open); }, [open]);

  const homeHref = routeHref("/#hero", pathname);
  const isActiveDestination = (href: string) => {
    if (href === "/batches") return pathname === href || pathname.startsWith("/batches/");
    if (href === "/events") return pathname === href;
    if (pathname !== "/") return false;
    const hash = `#${href.split("#")[1]}`;
    return currentHash === hash || (!currentHash && hash === "#hero");
  };
  const animateMobileTile = (tile: HTMLAnchorElement, pressed: boolean) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.to(tile, {
      scale: pressed ? 0.96 : 1,
      duration: pressed ? 0.1 : 0.28,
      ease: pressed ? "power2.out" : "elastic.out(1,0.7)",
      overwrite: "auto",
    });
  };
  const animateMenuPress = (button: HTMLButtonElement, pressed: boolean) => {
    if (!matchMedia(MOBILE_NAV_QUERY).matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.to(button, {
      scale: pressed ? 0.96 : 1,
      duration: pressed ? 0.1 : 0.32,
      ease: pressed ? "power2.out" : "elastic.out(1,0.7)",
      overwrite: "auto",
    });
  };

  return (
    <div className="navbar-anchor">
      <header className="nh-nav adaptive-nav" data-react-nav="true" ref={navRef}>
        <svg className="sn-wing sn-wing-left" viewBox="0 0 24 24" aria-hidden="true"><path d="M0 0H24V24Q24 0 0 0Z" /></svg>
<svg className="sn-wing sn-wing-right" viewBox="0 0 24 24" aria-hidden="true"><path d="M0 0H24Q0 0 0 24Z" /></svg>
<div className="sn-bar">
<a className="nh-brand" href={homeHref}>
          <span className="nh-logo">
            <Image alt="SECE logo" src="/images/a4c6cb95f2a6f5cb6817.webp" width={40} height={40} sizes="40px" loading="eager" />
          </span>
          <span>
            <b>SECE</b>
            <small>BPUT, Rourkela</small>
          </span>
        </a>
        <nav className="nh-links" aria-label="Primary navigation">
          <a className="sn-desktop" href={routeHref("/#projects", pathname)}>
            Projects
          </a>
          <a
            className="sn-desktop"
            href="/events"
            aria-current={pathname === "/events" ? "page" : undefined}
          >
            Events
          </a>
          <a className="sn-desktop" href="/batches" aria-current={pathname === "/batches" || pathname.startsWith("/batches/") ? "page" : undefined} onClick={(event) => { if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) { event.preventDefault(); router.push("/batches"); } }}>
            Batches
          </a>
          <a className="sn-desktop" href={routeHref("/#find-us", pathname)}>
            Find Us
          </a>
          <a
            className="nh-pill"
            href="/login"
            ref={portalRef}
            onPointerEnter={() => animatePortalHover(true)}
            onPointerLeave={() => animatePortalHover(false)}
            onPointerDown={(event) => {
              if (event.button === 0) pressPortal();
            }}
            onPointerUp={releasePortal}
            onPointerCancel={releasePortal}
            onFocus={() => animatePortalHover(true)}
            onBlur={() => animatePortalHover(false)}
            onKeyDown={(event) => {
              if (!event.repeat && (event.key === "Enter" || event.key === " ")) {
                if (event.key === " ") event.preventDefault();
                pressPortal();
              }
            }}
            onKeyUp={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                releasePortal();
                if (event.key === " ") event.currentTarget.click();
              }
            }}
          >
            <span className="sn-portal-sweep" aria-hidden="true" ref={portalSweepRef} />
            <span className="sn-portal-label">Portal access</span>
            <span className="sn-portal-arrow" aria-hidden="true" ref={portalArrowRef}>↗</span>
          </a>
          <button
            type="button"
            className="sn-menu"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            aria-controls="sn-panel"
            onClick={() => setOpen((isOpen) => !isOpen)}
            onPointerDown={(event) => {
              if (event.pointerType !== "mouse" || event.button === 0) {
                animateMenuPress(event.currentTarget, true);
              }
            }}
            onPointerUp={(event) => animateMenuPress(event.currentTarget, false)}
            onPointerCancel={(event) => animateMenuPress(event.currentTarget, false)}
            onPointerLeave={(event) => animateMenuPress(event.currentTarget, false)}
            onBlur={(event) => animateMenuPress(event.currentTarget, false)}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line className="sn-stroke-a" x1="7" y1="9" x2="17" y2="9" />
              <line className="sn-stroke-b" x1="7" y1="15" x2="17" y2="15" />
            </svg>
          </button>
        </nav>
        </div>
      <div
        id="sn-panel"
        className="sn-panel"
        data-lenis-prevent
        aria-hidden={!open}
        ref={panelRef}
      >
        <p className="sn-panel-label">Explore SECE</p>
        <div
          className="sn-panel-links"
          role="navigation"
          aria-label="All sections"
        >
          {links.map(({ label, href }) => (
            <a
              key={href}
              href={routeHref(href, pathname)}
              aria-current={
                isActiveDestination(href)
                  ? "page"
                  : undefined
              }
              onClick={(event) => handleMobileLinkClick(event, href)}
            >
              {label} <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
        <nav className="sn-mobile-grid" aria-label="All sections">
          {links.map(({ Icon, href, mobileLabel }) => (
            <a
              key={href}
              className="sn-mobile-tile"
              href={routeHref(href, pathname)}
              aria-current={isActiveDestination(href) ? "page" : undefined}
              onClick={(event) => handleMobileLinkClick(event, href)}
              onPointerDown={(event) => {
                if (event.pointerType !== "mouse" || event.button === 0) {
                  animateMobileTile(event.currentTarget, true);
                }
              }}
              onPointerUp={(event) => animateMobileTile(event.currentTarget, false)}
              onPointerCancel={(event) => animateMobileTile(event.currentTarget, false)}
              onPointerLeave={(event) => animateMobileTile(event.currentTarget, false)}
            >
              <span className="sn-mobile-tile-icon" aria-hidden="true">
                <Icon size={20} strokeWidth={1.7} />
              </span>
              <span className="sn-mobile-tile-label">{mobileLabel}</span>
              <span className="sn-mobile-tile-arrow" aria-hidden="true">↗</span>
            </a>
          ))}
        </nav>
        <a
          className="sn-panel-cta"
          href={mobileCta ? "/login" : routeHref("/#hero", pathname)}
          ref={exploreRef}
          onClick={handlePanelCta}
          onPointerEnter={() => animateExplore(true)}
          onPointerLeave={() => animateExplore(false)}
          onFocus={() => animateExplore(true)}
          onBlur={() => animateExplore(false)}
          onPointerDown={(event) => {
            if (event.button === 0) pressExplore();
          }}
          onPointerUp={releaseExplore}
          onPointerCancel={releaseExplore}
          onKeyDown={handleExploreKeyDown}
          onKeyUp={handleExploreKeyUp}
        >
          <em className="sn-panel-cta-label" ref={exploreTextRef}>{mobileCta ? "Portal access" : "Explore now"}</em>
          <span className="sn-panel-cta-arrow" aria-hidden="true" ref={exploreArrowRef}>↗</span>
        </a>
      </div>
</header>
    </div>
  );
}
