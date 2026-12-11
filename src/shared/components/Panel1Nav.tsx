import { useEffect, useRef } from "react";
import {
  ArrowRightLeft,
  ChevronLeft,
  ChevronRight,
  FilePlus2,
  LucideIcon,
  MessageSquare,
  Webhook,
} from "lucide-react";
import { PANEL_1_COLLAPSED_WIDTH } from "../constants/layout";

export interface NavItemConfig<T extends string = string> {
  id: T;
  label: string;
  count?: number;
  icon: LucideIcon;
  href?: string;
  openInNewTab?: boolean;
}

export interface NavSectionConfig<T extends string = string> {
  title: string;
  items: NavItemConfig<T>[];
}

interface Panel1NavProps<T extends string = string> {
  activeDestination: T;
  onSelectDestination: (id: T) => void;
  counts?: {
    moveRequests: number;
    allSessions: number;
    webhookEvents: number;
  };
  sections?: NavSectionConfig<T>[];
  navUsesOverlay: boolean;
  displayedWidth: number;
  wideCollapsed: boolean;
  onToggleWideCollapsed: () => void;
  drawerOpen: boolean;
  onCloseDrawer: () => void;
  onStartSplitterDrag: (startX: number) => void;
  onSplitterKeyAdjust: (delta: number) => void;
  menuToggleRef: React.RefObject<HTMLButtonElement | null>;
}

export function Panel1Nav<T extends string = string>({
  activeDestination,
  onSelectDestination,
  counts,
  sections,
  navUsesOverlay,
  displayedWidth,
  wideCollapsed,
  onToggleWideCollapsed,
  drawerOpen,
  onCloseDrawer,
  onStartSplitterDrag,
  onSplitterKeyAdjust,
  menuToggleRef,
}: Panel1NavProps<T>) {
  const navRef = useRef<HTMLElement>(null);

  const resolvedSections: NavSectionConfig<T>[] = sections || [
    {
      title: "Operations",
      items: [
        { id: "move-requests" as T, label: "Move Requests", count: counts?.moveRequests ?? 0, icon: ArrowRightLeft },
        { id: "sessions" as T, label: "All Sessions", count: counts?.allSessions ?? 0, icon: MessageSquare },
        { id: "webhook-events" as T, label: "Webhook Log", count: counts?.webhookEvents ?? 0, icon: Webhook },
        { id: "new-move" as T, label: "New Move Request", icon: FilePlus2 },
      ],
    },
  ];

  const isCollapsed = navUsesOverlay ? !drawerOpen : wideCollapsed;

  // When compact drawer opens, focus the selected destination; Tab cycles drawer <-> Menu toggle; Escape closes
  useEffect(() => {
    if (!navUsesOverlay || !drawerOpen) return;

    const currentBtn =
      navRef.current?.querySelector<HTMLElement>('[aria-current="page"]') ??
      navRef.current?.querySelector<HTMLElement>("button, a");
    currentBtn?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseDrawer();
        menuToggleRef.current?.focus();
        return;
      }
      if (e.key === "Tab" && navRef.current) {
        const drawerItems = Array.from(
          navRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]"),
        );
        const toggleEl = menuToggleRef.current;
        const cycle = toggleEl ? [toggleEl, ...drawerItems] : drawerItems;
        if (cycle.length === 0) return;

        const idx = cycle.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey) {
          if (idx <= 0) {
            e.preventDefault();
            cycle[cycle.length - 1].focus();
          }
        } else if (idx === cycle.length - 1 || idx === -1) {
          e.preventDefault();
          cycle[0].focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navUsesOverlay, drawerOpen, onCloseDrawer, menuToggleRef]);

  function handleDestinationClick(id: T) {
    onSelectDestination(id);
    if (navUsesOverlay && drawerOpen) {
      onCloseDrawer();
      menuToggleRef.current?.focus();
    }
  }

  const navClasses = [
    "panel-1",
    navUsesOverlay ? "nav-compact" : "",
    isCollapsed ? "p1-collapsed" : "",
    navUsesOverlay && drawerOpen ? "drawer-open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      {navUsesOverlay && <div className="nav-compact-spacer" aria-hidden="true" />}

      {navUsesOverlay && drawerOpen && (
        <div
          className="p1-drawer-backdrop"
          aria-hidden="true"
          onClick={() => {
            onCloseDrawer();
            menuToggleRef.current?.focus();
          }}
        />
      )}

      <nav
        id="panel-1-nav"
        ref={navRef}
        className={navClasses}
        aria-label="Primary navigation"
        style={navUsesOverlay ? undefined : { width: `${isCollapsed ? PANEL_1_COLLAPSED_WIDTH : displayedWidth}px` }}
      >
        <div className="p1-list">
          {resolvedSections.map((section) => (
            <div key={section.title}>
              <div className="p1-section-header">{section.title}</div>
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = activeDestination === item.id;
                if (item.href) {
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      target={item.openInNewTab ? "_blank" : undefined}
                      rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                      className="p1-nav-btn"
                      style={{ textDecoration: "none" }}
                      title={item.label}
                      aria-label={isCollapsed ? item.label : undefined}
                      onClick={() => {
                        if (navUsesOverlay && drawerOpen) {
                          onCloseDrawer();
                        }
                      }}
                    >
                      <span className="p1-nav-left">
                        <Icon size={15} strokeWidth={2} aria-hidden="true" />
                        <span className="p1-nav-label">{item.label}</span>
                      </span>
                    </a>
                  );
                }
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="p1-nav-btn"
                    aria-current={active ? "page" : undefined}
                    title={item.label}
                    aria-label={isCollapsed ? item.label : undefined}
                    onClick={() => handleDestinationClick(item.id)}
                  >
                    <span className="p1-nav-left">
                      <Icon size={15} strokeWidth={2} aria-hidden="true" />
                      <span className="p1-nav-label">{item.label}</span>
                    </span>
                    {typeof item.count === "number" && (
                      <span className="p1-nav-count tabular-nums">{item.count}</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {!navUsesOverlay && (
          <div className="p1-footer">
            <span className="icon-slot">
              <button
                type="button"
                className="icon-btn"
                aria-label={wideCollapsed ? "Expand navigation rail" : "Collapse navigation rail"}
                title={wideCollapsed ? "Expand navigation rail" : "Collapse navigation rail"}
                onClick={onToggleWideCollapsed}
              >
                {wideCollapsed ? (
                  <ChevronRight size={15} strokeWidth={2} aria-hidden="true" />
                ) : (
                  <ChevronLeft size={15} strokeWidth={2} aria-hidden="true" />
                )}
              </button>
            </span>
          </div>
        )}
      </nav>

      {!navUsesOverlay && !wideCollapsed && (
        <div className="splitter-seam">
          <button
            type="button"
            className="splitter-hit"
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize navigation panel"
            aria-valuemin={180}
            aria-valuemax={320}
            aria-valuenow={displayedWidth}
            onMouseDown={(e) => {
              e.preventDefault();
              onStartSplitterDrag(e.clientX);
            }}
            onTouchStart={(e) => {
              if (e.touches[0]) onStartSplitterDrag(e.touches[0].clientX);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") {
                e.preventDefault();
                onSplitterKeyAdjust(-16);
              } else if (e.key === "ArrowRight") {
                e.preventDefault();
                onSplitterKeyAdjust(16);
              }
            }}
          />
        </div>
      )}
    </>
  );
}
