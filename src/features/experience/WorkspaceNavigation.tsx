"use client";

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type RefObject } from "react";
import Link from "next/link";
import {
  Activity,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Compass,
  Check,
  ExternalLink,
  GraduationCap,
  FolderKanban,
  Home,
  LogOut,
  Plus,
  Search,
  SlidersHorizontal,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { gsap } from "gsap";
import "./workspace-navigation.css";

export type WorkspaceNavigationItem = {
  label: string;
  path: string;
  icon: LucideIcon;
  category?: string;
};

export type WorkspaceSwitcherOption = {
  id: string;
  label: string;
  detail: string;
};

export type WorkspaceSearchResult = {
  path: string;
  label: string;
  kind: string;
};

export type WorkspaceNotification = {
  title: string;
  detail: string;
};

export type WorkspacePanel = "workspace" | "search" | "notifications" | null;

const studentDock: WorkspaceNavigationItem[] = [
  { label: "Home", path: "/student", icon: Home },
  { label: "Projects", path: "/student/projects", icon: FolderKanban },
  { label: "Explore", path: "/student/communities", icon: Compass },
  { label: "Activity", path: "/student/messages", icon: Activity },
  { label: "Profile", path: "/student/profile", icon: UserRound },
];

const studentDesktopDock: WorkspaceNavigationItem[] = [
  { label: "Overview", path: "/student", icon: Home },
  { label: "Projects", path: "/student/projects", icon: FolderKanban },
  { label: "Communities", path: "/student/communities", icon: Users },
  { label: "Events", path: "/student/events", icon: CalendarDays },
  { label: "Learning", path: "/student/learning", icon: BookOpen },
  { label: "Activity", path: "/student/messages", icon: Activity },
  { label: "Profile", path: "/student/profile", icon: UserRound },
];

const councilDock: WorkspaceNavigationItem[] = [
  { label: "Home", path: "/council/software-head", icon: Home },
  { label: "Projects", path: "/council/software-head/publishing", icon: FolderKanban },
  { label: "Explore", path: "/council/software-head/members", icon: Compass },
  { label: "Activity", path: "/council/software-head/notifications", icon: Activity },
  { label: "Profile", path: "/council/software-head/profile", icon: UserRound },
];

const exploreItems: WorkspaceNavigationItem[] = [
  { label: "Communities", path: "/student/communities", icon: Users },
  { label: "Events", path: "/student/events", icon: CalendarDays },
  { label: "Learning", path: "/student/learning", icon: BookOpen },
];

type Props = {
  council: boolean;
  pathname: string;
  items: WorkspaceNavigationItem[];
  panel: WorkspacePanel;
  onPanelChange: (panel: WorkspacePanel) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  searchResults: WorkspaceSearchResult[];
  onSelectSearchResult: (result: WorkspaceSearchResult) => void;
  selectedResult: number;
  onSelectedResultChange: (index: number) => void;
  notifications: WorkspaceNotification[];
  accountName: string;
  avatarUrl?: string;
  accountInitial?: string;
  onNewDraft?: () => void;
  onPersonalize?: () => void;
  onViewMainPage: () => void;
  onSignOut?: () => void;
  workspaceLabel?: string;
  workspaceSubtitle?: string;
  accountIdentifier?: string;
  accountDesignation?: string;
  appointmentUid?: string;
  workspaceOptions?: WorkspaceSwitcherOption[];
  onWorkspaceSelect?: (workspaceId: string) => void;
  activityPath?: string;
  mobileDockItems?: WorkspaceNavigationItem[];
  desktopDockItems?: WorkspaceNavigationItem[];
};

function isCurrentPath(pathname: string, path: string) {
  return pathname === path || (path !== "/student" && path !== "/council/software-head" && pathname.startsWith(`${path}/`));
}

function getCompactWidth(header: HTMLDivElement) {
  const brand = header.querySelector<HTMLElement>(".wn-brand");
  const more = header.querySelector<HTMLElement>(".wn-more");
  if (!brand || !more) return 164;
  const childWidth = Array.from(brand.children).reduce((total, child) => total + child.getBoundingClientRect().width, 0);
  const gap = Number.parseFloat(getComputedStyle(brand).columnGap) || 0;
  const mobile = matchMedia("(max-width: 760px)").matches;
  const minimum = mobile ? 150 : 180;
  const maximum = mobile ? 170 : 200;
  return Math.ceil(Math.min(maximum, Math.max(minimum, childWidth + gap * Math.max(brand.children.length - 1, 0) + more.offsetWidth + 20)));
}

function getPanelContentHeight(content: HTMLDivElement) {
  return content.firstElementChild instanceof HTMLElement ? content.firstElementChild.scrollHeight : 0;
}

function getNavigationGroups(items: WorkspaceNavigationItem[], council: boolean) {
  const labels = ["WORKSPACE", "ACTIVITY & GROWTH", "PREFERENCES", "OPERATIONS", "REPORTS", "ADMINISTRATION"];
  const groups = new Map(labels.map((label) => [label, { label, items: [] as WorkspaceNavigationItem[] }]));
  items.forEach((item) => {
    if (item.category && groups.has(item.category)) {
      groups.get(item.category)?.items.push(item);
      return;
    }
    const path = item.path.toLowerCase();
    let group = 0;
    if (council) {
      const section = path.split("/")[3] || "";
      if (["communication", "members", "events", "finance", "forms-and-voting", "support", "hod-oversight", "notifications", "tasks"].includes(section)) group = 1;
      else if (["security", "app-settings", "integrations", "developer-operations", "profile", "academic-management"].includes(section)) group = 2;
    } else if (path.includes("/achievements") || path.includes("/opportunities") || path.includes("/messages")) {
      group = 1;
    } else if (path.includes("/profile") || path.includes("/academic") || path.includes("/settings")) {
      group = 2;
    }
    groups.get(labels[group])?.items.push(item);
  });
  return [...groups.values()].filter((group) => group.items.length > 0);
}

function useDockIndicator(
  navRef: RefObject<HTMLElement | null>,
  indicatorRef: RefObject<HTMLSpanElement | null>,
  pathname: string,
  vertical: boolean,
) {
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const previousPath = useRef(pathname);

  useEffect(() => {
    const nav = navRef.current;
    const indicator = indicatorRef.current;
    if (!nav || !indicator) return;

    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = (animate: boolean) => {
      const active = nav.querySelector<HTMLElement>("[aria-current=page]");
      if (!active) return;
      const navRect = nav.getBoundingClientRect();
      const activeRect = active.getBoundingClientRect();
      const targetPosition = vertical
        ? activeRect.top - navRect.top + 3
        : activeRect.left - navRect.left + 3;
      const targetLength = Math.max(0, (vertical ? activeRect.height : activeRect.width) - 6);
      const currentRect = indicator.getBoundingClientRect();
      const currentPosition = vertical
        ? currentRect.top - navRect.top
        : currentRect.left - navRect.left;
      const currentLength = vertical ? currentRect.height : currentRect.width;

      timeline.current?.kill();
      if (!animate || reduceMotion.matches || currentLength === 0) {
        if (vertical) gsap.set(indicator, { x: 0, y: targetPosition, height: targetLength });
        else gsap.set(indicator, { x: targetPosition, y: 0, width: targetLength });
        return;
      }

      const direction = Math.sign(targetPosition - currentPosition);
      const distance = Math.abs(targetPosition - currentPosition);
      const stretch = Math.min(targetLength * 0.46, distance * 0.17);
      const duration = Math.min(0.48, 0.3 + distance / 1400);
      const stretchedPosition = targetPosition - (direction < 0 ? stretch : 0);
      const stretchedLength = targetLength + stretch;
      const positionProp = vertical ? "y" : "x";
      const lengthProp = vertical ? "height" : "width";

      timeline.current = gsap.timeline({ defaults: { overwrite: "auto" } })
        .to(indicator, {
          [positionProp]: stretchedPosition,
          [lengthProp]: stretchedLength,
          duration,
          ease: "power3.out",
        })
        .to(indicator, {
          [positionProp]: targetPosition,
          [lengthProp]: targetLength,
          duration: 0.19,
          ease: "elastic.out(1, 0.78)",
        });
    };

    update(previousPath.current !== pathname);
    previousPath.current = pathname;
    const observer = new ResizeObserver(() => update(false));
    observer.observe(nav);
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(() => update(false));
    return () => {
      timeline.current?.kill();
      observer.disconnect();
      window.removeEventListener("resize", onResize);
    };

    function onResize() {
      update(false);
    }
  }, [navRef, indicatorRef, pathname, vertical]);
}

export function WorkspaceNavigation({
  council,
  pathname,
  items,
  panel,
  onPanelChange,
  searchQuery,
  onSearchQueryChange,
  searchResults,
  onSelectSearchResult,
  selectedResult,
  onSelectedResultChange,
  notifications,
  accountName,
  avatarUrl,
  accountInitial,
  onNewDraft,
  onPersonalize,
  onViewMainPage,
  onSignOut,
  workspaceLabel,
  workspaceSubtitle,
  accountIdentifier,
  accountDesignation,
  appointmentUid,
  workspaceOptions,
  onWorkspaceSelect,
  activityPath,
  mobileDockItems: configuredMobileDockItems,
  desktopDockItems: configuredDesktopDockItems,
}: Props) {
  const notchRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const animation = useRef<gsap.core.Timeline | null>(null);
  const scrollTimer = useRef<number | undefined>(undefined);
  const scrolling = useRef(false);
  const currentPanel = useRef<WorkspacePanel>(panel);
  const pendingExpandedState = useRef<string | null>(null);
  const [closingPanel, setClosingPanel] = useState<WorkspacePanel>(null);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [switchOpen, setSwitchOpen] = useState(false);
  const [identity, setIdentity] = useState({ name: accountName, avatar: avatarUrl || "", initial: accountInitial || accountName.charAt(0) });
  const updateStateRef = useRef<() => void>(() => {});
  const pendingNavigation = useRef<(() => void) | null>(null);
  const mobileDockRef = useRef<HTMLDivElement>(null);
  const desktopDockRef = useRef<HTMLElement>(null);
  const mobileIndicatorRef = useRef<HTMLSpanElement>(null);
  const desktopIndicatorRef = useRef<HTMLSpanElement>(null);
  const mobileDockContainerRef = useRef<HTMLElement>(null);
  const exploreMenuRef = useRef<HTMLDivElement>(null);
  const switchDetailsRef = useRef<HTMLDivElement>(null);
  const dockAnimation = useRef<gsap.core.Timeline | null>(null);
  const panelContent = panel ?? closingPanel;
  const mobileDockItems = configuredMobileDockItems ?? (council ? councilDock : studentDock);
  const desktopDockItems = configuredDesktopDockItems ?? (council ? councilDock : studentDesktopDock);
  const workspaceName = workspaceLabel ?? (council ? "Council Workspace" : "Student Workspace");
  const navigationGroups = getNavigationGroups(items, council);

  useDockIndicator(mobileDockRef, mobileIndicatorRef, pathname, false);
  useDockIndicator(desktopDockRef, desktopIndicatorRef, pathname, true);

  useEffect(() => {
    const nameElement = document.querySelector<HTMLElement>("#hd-name");
    const avatarElement = document.querySelector<HTMLElement>("#hd-avatar");
    if (!nameElement && !avatarElement) return;
    const updateIdentity = () => {
      const image = avatarElement?.querySelector("img");
      const name = nameElement?.textContent?.trim() || accountName;
      const initial = avatarElement?.textContent?.trim() || accountInitial || name.charAt(0);
      setIdentity({ name, avatar: image?.src || avatarUrl || "", initial });
    };
    updateIdentity();
    const observer = new MutationObserver(updateIdentity);
    if (nameElement) observer.observe(nameElement, { childList: true, characterData: true, subtree: true });
    if (avatarElement) observer.observe(avatarElement, { childList: true, characterData: true, subtree: true, attributes: true });
    return () => observer.disconnect();
  }, [accountName, accountInitial, avatarUrl]);

  useEffect(() => {
    currentPanel.current = panel;
    if (panel) {
      window.clearTimeout(scrollTimer.current);
      scrolling.current = false;
    }
    updateStateRef.current();
    if (panel === "search") {
      requestAnimationFrame(() => searchInputRef.current?.focus({ preventScroll: true }));
    } else if (panel === "workspace" || panel === "notifications") {
      requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>(".wn-panel-section")?.focus({ preventScroll: true }));
    }
  }, [panel]);

  useEffect(() => {
    const notch = notchRef.current;
    const header = headerRef.current;
    const content = panelRef.current;
    if (!panel || !notch || !header || !content) return;
    const updateHeight = () => {
      const viewportHeight = window.visualViewport?.height || window.innerHeight;
      const available = Math.max(0, viewportHeight - header.offsetHeight - 16);
      gsap.to(content, {
        height: Math.min(getPanelContentHeight(content), available),
        duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.22,
        ease: "power2.out",
        overwrite: "auto",
      });
    };
    const observer = new ResizeObserver(updateHeight);
    observer.observe(content);
    requestAnimationFrame(updateHeight);
    window.visualViewport?.addEventListener("resize", updateHeight);
    return () => {
      observer.disconnect();
      window.visualViewport?.removeEventListener("resize", updateHeight);
    };
  }, [panel, searchQuery, searchResults.length, switchOpen]);

  useEffect(() => {
    const dock = mobileDockContainerRef.current;
    const menu = exploreMenuRef.current;
    if (!dock || !menu) return;
    dockAnimation.current?.kill();
    menu.inert = !exploreOpen;
    dock.dataset.open = String(exploreOpen);
    dockAnimation.current = gsap.timeline({
      defaults: { duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.32, ease: "power3.out", overwrite: "auto" },
    })
      .to(dock, { height: exploreOpen ? 56 + menu.scrollHeight : 56 }, 0)
      .to(menu, { height: exploreOpen ? menu.scrollHeight : 0, opacity: exploreOpen ? 1 : 0, y: exploreOpen ? 0 : 8 }, 0);
    return () => { dockAnimation.current?.kill(); };
  }, [exploreOpen]);

  useEffect(() => {
    const details = switchDetailsRef.current;
    if (!details) return;
    const height = switchOpen ? details.scrollHeight : 0;
    gsap.to(details, {
      height,
      opacity: switchOpen ? 1 : 0,
      duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.24,
      ease: "power2.out",
      overwrite: "auto",
    });
  }, [switchOpen]);

  useEffect(() => {
    const notch = notchRef.current;
    const header = headerRef.current;
    const content = panelRef.current;
    if (!notch || !header || !content) return;

    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const setState = (state: string) => {
      const compact = state === "SCROLLING_PILL";
      const expanded = state.startsWith("EXPANDED_");
      if (expanded && pendingExpandedState.current) return;
      if (expanded && notch.dataset.state === "SCROLLING_PILL") {
        pendingExpandedState.current = state;
        setState("IDLE_NOTCH");
        return;
      }
      if (!expanded && state !== "IDLE_NOTCH") pendingExpandedState.current = null;
      notch.dataset.state = state;
      const viewportWidth = document.documentElement.clientWidth;
      const maxWidth = Math.max(0, viewportWidth - 32);
      const mobile = matchMedia("(max-width: 760px)").matches;
      const width = compact
        ? Math.min(maxWidth, getCompactWidth(header))
        : expanded
          ? Math.min(maxWidth, mobile ? Math.min(viewportWidth - 32, 320) : 448)
          : Math.min(maxWidth, mobile ? 268 : 332);
      const contentHeight = expanded
        ? Math.min(getPanelContentHeight(content), Math.max(0, window.innerHeight - header.offsetHeight - 24))
        : 0;

      animation.current?.kill();
      content.inert = !expanded;

      const targets = Array.from(content.querySelectorAll<HTMLElement>(".wn-panel-item, .wn-panel-control"));
      const utilities = header.querySelector<HTMLElement>(".wn-utilities");
      const moreIcon = header.querySelector<SVGElement>(".wn-more svg");
      const wings = Array.from(notch.querySelectorAll<SVGElement>(".wn-wing"));
      if (reduceMotion.matches) {
        notch.style.overflow = compact ? "hidden" : "visible";
        gsap.set(notch, {
          width,
          y: compact ? 10 : 0,
          borderTopLeftRadius: compact ? 9999 : 0,
          borderTopRightRadius: compact ? 9999 : 0,
          borderBottomLeftRadius: compact ? 9999 : expanded ? 22 : 14,
          borderBottomRightRadius: compact ? 9999 : expanded ? 22 : 14,
          "--wn-wing": compact ? 0 : 1,
        });
        gsap.set(header, { height: compact ? 34 : mobile ? 38 : 42 });
        gsap.set(header, { gap: compact ? 4 : 5, paddingLeft: compact ? 8 : 7, paddingRight: compact ? 8 : 7 });
        if (utilities) gsap.set(utilities, {
          width: compact || expanded ? 0 : 63,
          autoAlpha: compact || expanded ? 0 : 1,
          x: compact || expanded ? 10 : 0,
        });
        gsap.set(wings, { autoAlpha: compact ? 0 : 1 });
        if (moreIcon) gsap.set(moreIcon, { rotation: expanded ? 45 : 0 });
        gsap.set(content, { height: contentHeight, opacity: expanded ? 1 : 0 });
        if (targets.length) gsap.set(targets, { y: 0, opacity: expanded ? 1 : 0 });
        if (!expanded) {
          setClosingPanel(null);
          pendingNavigation.current?.();
          pendingNavigation.current = null;
        }
        if (notch.dataset.state === "IDLE_NOTCH" && pendingExpandedState.current) {
          const expandedState = pendingExpandedState.current;
          pendingExpandedState.current = null;
          setState(expandedState);
        }
        return;
      }

      const duration = compact ? 0.33 : expanded ? 0.48 : 0.42;
      notch.style.overflow = "visible";
      gsap.set(wings, { autoAlpha: 1 });
      const timeline = gsap.timeline({
        defaults: { duration, ease: "power3.out", overwrite: "auto" },
      });
      animation.current = timeline;
      timeline
        .to(notch, {
          width,
          y: compact ? 10 : 0,
          borderTopLeftRadius: compact ? 9999 : 0,
          borderTopRightRadius: compact ? 9999 : 0,
          borderBottomLeftRadius: compact ? 9999 : expanded ? 22 : 14,
          borderBottomRightRadius: compact ? 9999 : expanded ? 22 : 14,
          "--wn-wing": compact ? 0 : 1,
        }, 0)
        .to(header, { height: compact ? 34 : mobile ? 38 : 42 }, 0)
        .to(header, { gap: compact ? 4 : 5, paddingLeft: compact ? 8 : 7, paddingRight: compact ? 8 : 7 }, 0)
        .to(content, { height: contentHeight, opacity: expanded ? 1 : 0 }, 0);
      if (targets.length) timeline.to(targets, {
          y: expanded ? 0 : -7,
          opacity: expanded ? 1 : 0,
          duration: 0.22,
          stagger: expanded ? 0.035 : 0.012,
        }, expanded ? 0.08 : 0);
      if (utilities) timeline.to(utilities, {
        width: compact || expanded ? 0 : 63,
        autoAlpha: compact || expanded ? 0 : 1,
        x: compact || expanded ? 10 : 0,
      }, 0);
      timeline.to(wings, { autoAlpha: compact ? 0 : 1, duration: compact ? 0.22 : 0.28 }, compact ? 0.08 : 0);
      if (moreIcon) timeline.to(moreIcon, { rotation: expanded ? 45 : 0, duration: 0.25 }, 0);
      timeline.eventCallback("onComplete", () => {
        if (notch.dataset.state === "IDLE_NOTCH" && pendingExpandedState.current) {
          const expandedState = pendingExpandedState.current;
          pendingExpandedState.current = null;
          setState(expandedState);
        }
        if (notch.dataset.state === "SCROLLING_PILL") {
          notch.style.overflow = "hidden";
          wings.forEach((wing) => { wing.style.visibility = "hidden"; });
        }
        if (!expanded) {
          setClosingPanel(null);
          pendingNavigation.current?.();
          pendingNavigation.current = null;
        }
      });
    };

    const updateState = () => {
      if (currentPanel.current) {
        setState(`EXPANDED_${currentPanel.current.toUpperCase()}`);
      } else {
        setState(scrolling.current ? "SCROLLING_PILL" : "IDLE_NOTCH");
      }
    };
    updateStateRef.current = updateState;
    const onScroll = () => {
      if (currentPanel.current) return;
      window.clearTimeout(scrollTimer.current);
      if (!scrolling.current) {
        scrolling.current = true;
        updateState();
      }
      scrollTimer.current = window.setTimeout(() => {
        scrolling.current = false;
        updateState();
      }, 230);
    };
    updateState();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", updateState, { passive: true });
    return () => {
      window.clearTimeout(scrollTimer.current);
      animation.current?.kill();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", updateState);
    };
  }, []);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Element)) return;
      if (currentPanel.current) {
        if (notchRef.current?.contains(event.target)) return;
        pendingExpandedState.current = null;
        setClosingPanel(currentPanel.current);
        onPanelChange(null);
        return;
      }
      if (exploreOpen && !event.target.closest(".wn-dock-mobile")) setExploreOpen(false);
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (!currentPanel.current && exploreOpen) {
        setExploreOpen(false);
        document.querySelector<HTMLButtonElement>(".wn-explore-trigger")?.focus();
        return;
      }
      if (!currentPanel.current) return;
      event.preventDefault();
      pendingExpandedState.current = null;
      setClosingPanel(currentPanel.current);
      onPanelChange(null);
      moreButtonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [exploreOpen, onPanelChange]);

  const openPanel = (next: Exclude<WorkspacePanel, null>) => {
    window.clearTimeout(scrollTimer.current);
    scrolling.current = false;
    pendingExpandedState.current = null;
    pendingNavigation.current = null;
    setClosingPanel(null);
    setExploreOpen(false);
    onPanelChange(next);
  };
  const closePanel = (afterClose?: () => void) => {
    pendingExpandedState.current = null;
    if (panel) {
      setClosingPanel(panel);
      pendingNavigation.current = afterClose || null;
    } else {
      afterClose?.();
    }
    onPanelChange(null);
  };
  const visibleSearchResults = searchResults.slice(0, 12);
  const onSearchKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      onSelectedResultChange((selectedResult + delta + Math.max(visibleSearchResults.length, 1)) % Math.max(visibleSearchResults.length, 1));
    } else if (event.key === "Enter" && visibleSearchResults[selectedResult]) {
      event.preventDefault();
      onSelectSearchResult(visibleSearchResults[selectedResult]);
      closePanel();
    }
  };

  const renderDockItems = (dockItems: WorkspaceNavigationItem[]) =>
    dockItems.map(({ label, path, icon: Icon }) => (
      <Link
        className="wn-dock-item"
        href={path}
        key={path}
        aria-label={label}
        aria-current={isCurrentPath(pathname, path) ? "page" : undefined}
        onClick={() => closePanel()}
      >
        <Icon aria-hidden="true" />
        <span>{label}</span>
      </Link>
    ));

  const renderMobileDock = () =>
    mobileDockItems.map(({ label, path, icon: Icon }) =>
      label === "Explore" ? (
        <button
          className="wn-dock-item wn-explore-trigger"
          key={path}
          type="button"
          aria-label="Explore communities, events, and learning"
          aria-expanded={exploreOpen}
          aria-current={isCurrentPath(pathname, path) || undefined}
          onClick={() => {
            closePanel();
            setExploreOpen((isOpen) => !isOpen);
          }}
        >
          <Icon aria-hidden="true" />
          <span>Explore</span>
        </button>
      ) : (
        <Link
          className="wn-dock-item"
          href={path}
          key={path}
          aria-label={label}
          aria-current={isCurrentPath(pathname, path) ? "page" : undefined}
          onClick={() => {
            closePanel();
            setExploreOpen(false);
          }}
        >
          <Icon aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ),
    );

  const renderWorkspaceLinks = () => (
    <>
      {navigationGroups.map(({ label, items: groupItems }) => (
        <section className="wn-navigation-group" key={label} aria-label={label}>
          <h2 className="wn-section-label">{label}</h2>
          <div className="wn-route-list">
            {groupItems.map(({ label: itemLabel, path, icon: Icon }) => (
              <Link
                className="wn-panel-item"
                href={path}
                key={path}
                aria-current={isCurrentPath(pathname, path) ? "page" : undefined}
                onClick={() => closePanel()}
              >
                <Icon aria-hidden="true" />
                <span>{itemLabel}</span>
              </Link>
            ))}
            {label === "ACTIVITY & GROWTH" && (
              <button className="wn-panel-item wn-main-page" type="button" onClick={() => closePanel(onViewMainPage)}>
                <ExternalLink aria-hidden="true" />
                <span>View main page</span>
              </button>
            )}
          </div>
        </section>
      ))}
      {!navigationGroups.some((group) => group.label === "ACTIVITY & GROWTH") && (
        <section className="wn-navigation-group" aria-label="ACTIVITY & GROWTH">
          <h2 className="wn-section-label">ACTIVITY &amp; GROWTH</h2>
          <div className="wn-route-list">
            <button className="wn-panel-item wn-main-page" type="button" onClick={() => closePanel(onViewMainPage)}>
              <ExternalLink aria-hidden="true" />
              <span>View main page</span>
            </button>
          </div>
        </section>
      )}
    </>
  );

  return (
    <>
      <div className="workspace-navbar-anchor">
        <header className="workspace-navbar" data-state="IDLE_NOTCH" ref={notchRef}>
          <svg className="wn-wing wn-wing-left" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M0 0H16V16Q16 0 0 0Z" />
          </svg>
          <svg className="wn-wing wn-wing-right" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M0 0H16Q0 0 0 16Z" />
          </svg>
          <div className="wn-header" ref={headerRef}>
            <button
              className="wn-brand"
              type="button"
              aria-label={`${workspaceName}. Open workspace menu`}
              aria-expanded={panel === "workspace"}
              onClick={() => panel ? closePanel() : openPanel("workspace")}
            >
              <img src="/images/a4c6cb95f2a6f5cb6817.webp" alt="" />
              <span className="wn-brand-copy">
                <strong>SECE</strong>
                <small>{workspaceName}</small>
              </span>
              <ChevronDown aria-hidden="true" />
            </button>
            <div className="wn-utilities" aria-hidden={panel !== null} inert={panel !== null}>
              <button
                type="button"
                aria-label="Search workspace"
                onClick={() => {
                  onSearchQueryChange("");
                  onSelectedResultChange(0);
                  openPanel("search");
                }}
              >
                <Search aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={`Notifications${notifications.length ? `, ${notifications.length} recent` : ""}`}
                onClick={() => openPanel("notifications")}
              >
                <Bell aria-hidden="true" />
                {notifications.length > 0 && <span className="wn-unread-dot" />}
              </button>
            </div>
            <button
              className="wn-more"
              type="button"
              aria-label={panel ? "Close workspace panel" : "Open workspace panel"}
              aria-expanded={panel !== null}
              aria-controls="workspace-panel"
              ref={moreButtonRef}
              onClick={() => panel ? closePanel() : openPanel("workspace")}
            >
              <Plus aria-hidden="true" />
            </button>
          </div>

          <div
            id="workspace-panel"
            className="wn-panel"
            aria-hidden={panel === null}
            inert={panel === null}
            ref={panelRef}
          >
            {panelContent === "search" && (
              <section className="wn-panel-section" aria-label="Search workspace">
                <h2 className="wn-section-label">WORKSPACE SEARCH</h2>
                <label className="wn-search">
                  <Search aria-hidden="true" />
                  <input
                    ref={searchInputRef}
                    role="combobox"
                    aria-expanded="true"
                    value={searchQuery}
                    placeholder="Search anything..."
                    aria-label="Search anything in this workspace"
                    aria-controls="workspace-search-results"
                    aria-activedescendant={visibleSearchResults.length ? `wn-search-${selectedResult}` : undefined}
                    onChange={(event) => {
                      onSearchQueryChange(event.target.value);
                      onSelectedResultChange(0);
                    }}
                    onKeyDown={onSearchKeyDown}
                  />
                </label>
                <div id="workspace-search-results" className="wn-search-results" role="listbox">
                  {visibleSearchResults.map((result, index) => (
                    <button
                      className="wn-search-result"
                      id={`wn-search-${index}`}
                      key={`${result.path}-${index}`}
                      type="button"
                      role="option"
                      aria-selected={selectedResult === index}
                      onMouseEnter={() => onSelectedResultChange(index)}
                      onClick={() => {
                        onSelectSearchResult(result);
                        closePanel();
                      }}
                    >
                      <span>{result.label}</span>
                      <small>{result.kind}</small>
                    </button>
                  ))}
                  {searchResults.length === 0 && <p className="wn-empty">No matching workspace pages or records.</p>}
                </div>
              </section>
            )}

            {panelContent === "notifications" && (
              <section className="wn-panel-section" aria-label="Workspace notifications" tabIndex={-1}>
                <h2 className="wn-section-label">NOTIFICATIONS</h2>
                {notifications.length > 0 ? (
                  <div className="wn-notifications">
                    {notifications.map((notification, index) => (
                      <div className="wn-notification" key={`${notification.title}-${index}`}>
                        <Bell className="notification-empty-icon" aria-hidden="true" />
                        <span><strong>{notification.title}</strong><small>{notification.detail}</small></span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="wn-notification-empty">
                    <Bell className="notification-empty-icon" aria-hidden="true" />
                    <span><strong>All caught up</strong><small>No unread notifications.</small></span>
                  </div>
                )}
                <Link className="wn-panel-control wn-secondary-action" href={activityPath ?? (council ? "/council/software-head/notifications" : "/student/messages")} onClick={() => closePanel()}>
                  View activity
                </Link>
              </section>
            )}

            {panelContent === "workspace" && (
              <section className="wn-panel-section" aria-label="Workspace menu" tabIndex={-1}>
                <h2 className="wn-section-label wn-workspace-heading">YOUR WORKSPACE</h2>
                <div className="wn-account-card">
                  {identity.avatar ? <img src={identity.avatar} alt="" /> : <span className="wn-account-avatar">{identity.initial}</span>}
                  <span className="wn-account-copy">
                    <strong>{identity.name}</strong>
                    <small>{accountIdentifier || workspaceSubtitle || workspaceName}</small>
                    {accountDesignation && <small>{accountDesignation}{appointmentUid ? ` · ${appointmentUid}` : ""}</small>}
                  </span>
                  <Check className="wn-account-check" aria-label="Selected workspace" />
                </div>
                <div className="wn-workspace-switcher">
                  <button className="wn-switch-trigger" type="button" aria-expanded={switchOpen} onClick={() => setSwitchOpen((open) => !open)}>
                    <GraduationCap aria-hidden="true" />
                    <span>Switch workspace</span>
                    <ChevronDown aria-hidden="true" />
                  </button>
                  <div className="wn-switch-details" ref={switchDetailsRef} aria-hidden={!switchOpen} inert={!switchOpen}>
                    {workspaceOptions?.length ? workspaceOptions.map((option) => (
                      <button
                        className={`wn-switch-current${option.label === workspaceName ? " is-current" : ""}`}
                        key={option.id}
                        type="button"
                        aria-current={option.label === workspaceName ? "true" : undefined}
                        onClick={() => closePanel(() => onWorkspaceSelect?.(option.id))}
                      >
                        <span>{option.label}</span>
                        <small>{option.detail}</small>
                        {option.label === workspaceName && <Check aria-hidden="true" />}
                      </button>
                    )) : (
                      <>
                        <div className="wn-switch-current" aria-current="true">
                          <span>{workspaceName}</span>
                          <small>Current workspace</small>
                          <Check aria-hidden="true" />
                        </div>
                        <p>Only workspaces assigned to this account appear here.</p>
                      </>
                    )}
                  </div>
                </div>
                {renderWorkspaceLinks()}
                <div className="wn-quick-actions">
                  {onPersonalize && (
                    <button className="wn-panel-control" type="button" onClick={() => closePanel(onPersonalize)}>
                      <SlidersHorizontal aria-hidden="true" /> Personalize workspace
                    </button>
                  )}
                  {onNewDraft && (
                    <button className="wn-panel-control" type="button" onClick={() => closePanel(onNewDraft)}>
                      <Plus aria-hidden="true" /> New draft
                    </button>
                  )}
                  {onSignOut && (
                    <button className="wn-panel-control wn-sign-out" type="button" onClick={() => closePanel(onSignOut)}>
                      <LogOut aria-hidden="true" /> Sign out
                    </button>
                  )}
                </div>
              </section>
            )}
          </div>
        </header>
      </div>

      <nav className="wn-dock wn-dock-mobile" aria-label="Mobile workspace navigation" ref={mobileDockContainerRef}>
        <div className="wn-explore-menu" ref={exploreMenuRef} aria-hidden={!exploreOpen} inert={!exploreOpen}>
          {(council ? [
            { label: "Members", path: "/council/software-head/members", icon: Users },
            { label: "Events", path: "/council/software-head/events", icon: CalendarDays },
            { label: "Publishing", path: "/council/software-head/publishing", icon: FolderKanban },
          ] : exploreItems).map(({ label, path, icon: Icon }) => (
            <Link
              className="wn-explore-link"
              href={path}
              key={path}
              aria-current={isCurrentPath(pathname, path) ? "page" : undefined}
              onClick={() => {
                closePanel();
                setExploreOpen(false);
              }}
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </Link>
          ))}
        </div>
        <div className="wn-dock-row" ref={mobileDockRef}>
          <span className="wn-dock-indicator" ref={mobileIndicatorRef} aria-hidden="true" />
          {renderMobileDock()}
        </div>
      </nav>
      <nav className="wn-dock wn-dock-desktop" aria-label="Desktop workspace navigation" ref={desktopDockRef}>
        <span className="wn-dock-indicator" ref={desktopIndicatorRef} aria-hidden="true" />
        {renderDockItems(desktopDockItems)}
      </nav>
    </>
  );
}
