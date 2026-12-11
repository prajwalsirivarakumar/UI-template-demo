import { forwardRef } from "react";
import {
  Bell,
  HelpCircle,
  KeyRound,
  LogOut,
  Menu,
  Moon,
  PauseCircle,
  PlayCircle,
  Search,
  Shield,
  Sun,
  X,
} from "lucide-react";
import { DEMO_PROJECTS, DemoProjectId } from "../data/demoUiData";

interface DemoGlobalBarProps {
  activeProject: DemoProjectId;
  onSelectProject: (id: DemoProjectId) => void;
  navUsesOverlay: boolean;
  drawerOpen: boolean;
  onToggleDrawer: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  operatorLabel: string;
  automationPaused: boolean;
  onToggleAutomationPaused: () => void;
  pendingApprovalCount: number;
  onOpenApprovals: () => void;
  onOpenHelp: () => void;
  onSimulateExpiry: () => void;
  onSignOut: () => void;
}

export const DemoGlobalBar = forwardRef<HTMLButtonElement, DemoGlobalBarProps>(function DemoGlobalBar(
  {
    activeProject,
    onSelectProject,
    navUsesOverlay,
    drawerOpen,
    onToggleDrawer,
    searchQuery,
    onSearchChange,
    searchInputRef,
    theme,
    onToggleTheme,
    operatorLabel,
    automationPaused,
    onToggleAutomationPaused,
    pendingApprovalCount,
    onOpenApprovals,
    onOpenHelp,
    onSimulateExpiry,
    onSignOut,
  },
  menuToggleRef,
) {
  return (
    <header className="global-bar">
      <div className="global-bar-left">
        {navUsesOverlay && (
          <span className="icon-slot">
            <button
              ref={menuToggleRef}
              type="button"
              className="icon-btn bordered"
              aria-label={drawerOpen ? "Close navigation drawer" : "Open navigation drawer"}
              aria-expanded={drawerOpen}
              aria-controls="panel-1-nav"
              title={drawerOpen ? "Close navigation" : "Open navigation"}
              onClick={onToggleDrawer}
            >
              {drawerOpen ? <X size={18} strokeWidth={2} aria-hidden="true" /> : <Menu size={18} strokeWidth={2} aria-hidden="true" />}
            </button>
          </span>
        )}
        <div className="brand-mark">
          <span className="brand-icon">
            <Shield size={18} strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="brand-name">IT Automation</span>
          <span className="version-badge tabular-nums demo-hide-compact">TEMPLATE</span>
        </div>
        <select
          className="form-select demo-project-select"
          aria-label="Select Automation Use Case"
          title="Switch between unified platform view or an individual automation project"
          value={activeProject}
          onChange={(e) => onSelectProject(e.target.value as DemoProjectId)}
        >
          {DEMO_PROJECTS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.shortLabel}
            </option>
          ))}
        </select>
      </div>

      <div className="global-bar-center">
        <div className="global-search-wrap">
          <span className="global-search-icon">
            <Search size={14} strokeWidth={2} aria-hidden="true" />
          </span>
          <input
            ref={searchInputRef}
            type="search"
            className="global-search-input"
            aria-label="Global search across tickets, assets, groups, or settings"
            placeholder="Search tickets, assets, rules, or settings (/)..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {!searchQuery && <span className="kbd-hint">/</span>}
        </div>
      </div>

      <div className="global-bar-right">
        <span className="demo-status-pill" title="Backend, LDAPS, and Comm100 demo state">
          <span className={`demo-dot ${automationPaused ? "paused" : ""}`} aria-hidden="true" />
          <span>{automationPaused ? "Automation Paused" : "System Online"}</span>
        </span>

        <button
          type="button"
          className="btn btn-sm"
          onClick={onToggleAutomationPaused}
          title={automationPaused ? "Resume automated AD moves" : "Pause automated AD moves globally"}
        >
          {automationPaused ? <PlayCircle size={14} strokeWidth={2} aria-hidden="true" /> : <PauseCircle size={14} strokeWidth={2} aria-hidden="true" />}
          <span>{automationPaused ? "Resume" : "Pause Automation"}</span>
        </button>

        {pendingApprovalCount > 0 && (
          <button
            type="button"
            className="btn btn-sm"
            onClick={onOpenApprovals}
            title="View settings waiting for second-admin approval"
          >
            <Bell size={14} strokeWidth={2} aria-hidden="true" />
            <span className="tabular-nums">Approval ({pendingApprovalCount})</span>
          </button>
        )}

        <span className="icon-slot">
          <button
            type="button"
            className="icon-btn bordered"
            aria-label="How this page works"
            title="How this page works"
            onClick={onOpenHelp}
          >
            <HelpCircle size={14} strokeWidth={2} aria-hidden="true" />
          </button>
        </span>

        <span className="user-pill-info" title={`Signed in as ${operatorLabel}`}>
          <span>{operatorLabel}</span>
        </span>

        <span className="icon-slot">
          <button
            type="button"
            className="icon-btn bordered"
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            onClick={onToggleTheme}
          >
            {theme === "light" ? <Moon size={15} strokeWidth={2} aria-hidden="true" /> : <Sun size={15} strokeWidth={2} aria-hidden="true" />}
          </button>
        </span>

        <span className="icon-slot">
          <button
            type="button"
            className="icon-btn bordered"
            aria-label="Simulate session expiry"
            title="Simulate session expiry (test reauthentication)"
            onClick={onSimulateExpiry}
          >
            <KeyRound size={14} strokeWidth={2} aria-hidden="true" />
          </button>
        </span>

        <span className="icon-slot">
          <button
            type="button"
            className="icon-btn bordered"
            aria-label="Sign out"
            title="Sign out"
            onClick={onSignOut}
          >
            <LogOut size={14} strokeWidth={2} aria-hidden="true" />
          </button>
        </span>
      </div>
    </header>
  );
});

