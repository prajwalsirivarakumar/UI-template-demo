import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  BarChart3,
  Download,
  FolderGit2,
  Home,
  Inbox,
  PauseCircle,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";
import { AuthModal } from "@shared/components/AuthModal";
import { NavSectionConfig, Panel1Nav } from "@shared/components/Panel1Nav";
import { SupportedViewportGate } from "@shared/components/SupportedViewportGate";
import { ToastItem, ToastRegion } from "@shared/components/ToastRegion";
import { OutlookModalCard } from "@shared/components/OutlookModalCard";
import {
  clampSavedPanel1,
  clampSavedPanel2,
  computeDisplayedWidths,
  defaultPanel2Width,
  isViewportSupported,
  PANEL_1_DEFAULT_WIDTH,
} from "@shared/constants/layout";
import {
  buildCsvTableText,
  sanitizeFilename,
  TableColumn,
  triggerCsvDownload,
} from "@shared/utils/presentationExport";
import { DemoGlobalBar } from "./components/DemoGlobalBar";
import { DemoUiDetail } from "./components/DemoUiDetail";
import {
  ConfigVersionItem,
  DEMO_PROJECTS,
  DemoConnectorConfig,
  DemoDest,
  DemoOuRule,
  DemoProjectId,
  DemoRbacEntry,
  DemoTicket,
  INITIAL_AUDIT_DIFFS,
  INITIAL_CONFIG_VERSIONS,
  INITIAL_CONNECTORS,
  INITIAL_DEMO_OU_RULES,
  INITIAL_DEMO_RBAC,
  INITIAL_DEMO_TICKETS,
  INITIAL_PENDING_APPROVALS,
  INITIAL_SESSION_TRAILS,
  maskEmailAddress,
  PendingApprovalItem,
} from "./data/demoUiData";

interface DemoAuthState {
  status: "anonymous" | "authenticated" | "expired";
  subjectId: string | null;
  username: string;
  roleLabel: string;
}

interface StreamItem {
  key: string;
  groupHeader?: string;
  title: string;
  timestamp: string;
  metaLeft: string;
  badge1Text: string;
  badge1Tone: "primary" | "success" | "warning" | "danger" | "neutral";
  badge2Text?: string;
  badge2Tone?: "primary" | "success" | "warning" | "danger" | "neutral";
}

const DEST_LABELS: Record<DemoDest, string> = {
  home: "Overview",
  tickets: "All Tickets",
  rbac: "User Access (RBAC)",
  "ou-mappings": "Policies & Rules",
  "system-config": "System & Config",
  reports: "Reports & Audit History",
};

const QUICK_CHIPS: Record<DemoDest, { id: string; label: string }[]> = {
  home: [
    { id: "all", label: "All Views" },
    { id: "attention", label: "Needs Attention" },
  ],
  tickets: [
    { id: "all", label: "All" },
    { id: "review", label: "Escalated / Error" },
    { id: "completed", label: "Auto-Closed" },
    { id: "blocked", label: "Blocked" },
  ],
  rbac: [
    { id: "all", label: "All" },
    { id: "included", label: "Included Groups" },
    { id: "excluded", label: "Overrides / Excluded" },
  ],
  "ou-mappings": [
    { id: "all", label: "All Rules" },
    { id: "pattern", label: "Allowed Routes" },
    { id: "protected", label: "Blocked Guardrails" },
  ],
  "system-config": [
    { id: "all", label: "All Settings" },
    { id: "changed", label: "Changed from default" },
    { id: "advanced", label: "Show advanced" },
  ],
  reports: [
    { id: "all", label: "All" },
    { id: "reports", label: "Reports" },
    { id: "audit", label: "Immutable Audit" },
  ],
};

export function DemoUiApp() {
  const [viewport, setViewport] = useState(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [destination, setDestination] = useState<DemoDest>("home");
  const [wideCollapsed, setWideCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [savedPanel1, setSavedPanel1] = useState(PANEL_1_DEFAULT_WIDTH);
  const [savedPanel2, setSavedPanel2] = useState(() => defaultPanel2Width(window.innerWidth));

  // Demo Auth State (supports admin & admin2 for Dual-Admin approval demo)
  const [auth, setAuth] = useState<DemoAuthState>({
    status: "anonymous",
    subjectId: null,
    username: "",
    roleLabel: "",
  });
  const [loginUsername, setLoginUsername] = useState("admin");
  const [recoveryCancelled, setRecoveryCancelled] = useState(false);

  // Navigation & filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [chipByDest, setChipByDest] = useState<Record<DemoDest, string>>({
    home: "all",
    tickets: "all",
    rbac: "all",
    "ou-mappings": "all",
    "system-config": "all",
    reports: "all",
  });
  const [selectedByDest, setSelectedByDest] = useState<Record<DemoDest, string>>({
    home: "home-summary",
    tickets: "REQ-00148",
    rbac: "RBAC-01",
    "ou-mappings": "RULE-10",
    "system-config": "cfg-comm100",
    reports: "rpt-region",
  });

  // Pure in-memory Demo UI state (zero interference with existing backend/DB)
  const [activeProject, setActiveProject] = useState<DemoProjectId>("all");
  const [automationPaused, setAutomationPaused] = useState(false);
  const [tickets, setTickets] = useState<DemoTicket[]>(() => INITIAL_DEMO_TICKETS);
  const [rbacEntries, setRbacEntries] = useState<DemoRbacEntry[]>(() => INITIAL_DEMO_RBAC);
  const [ouRules, setOuRules] = useState<DemoOuRule[]>(() => INITIAL_DEMO_OU_RULES);
  const [connectors, setConnectors] = useState<DemoConnectorConfig[]>(() => INITIAL_CONNECTORS);
  const [pendingApprovals, setPendingApprovals] = useState<PendingApprovalItem[]>(() => INITIAL_PENDING_APPROVALS);
  const [configVersions, setConfigVersions] = useState<ConfigVersionItem[]>(() => INITIAL_CONFIG_VERSIONS);
  const [auditDiffs, setAuditDiffs] = useState(() => INITIAL_AUDIT_DIFFS);
  const [sessionTrails, setSessionTrails] = useState(() => INITIAL_SESSION_TRAILS);
  const [guardDisabledOnly, setGuardDisabledOnly] = useState(true);
  const [guardRegionIso, setGuardRegionIso] = useState(true);
  const [retentionDays, setRetentionDays] = useState("90 days");

  // Help modal + Quick Add modal
  const [helpOpen, setHelpOpen] = useState(false);
  const [addModal, setAddModal] = useState<"none" | "rbac" | "ou-rule">("none");
  const [newRbacName, setNewRbacName] = useState("");
  const [newRbacRole, setNewRbacRole] = useState<"Requester" | "Admin" | "Auditor">("Requester");
  const [newRbacScope, setNewRbacScope] = useState<"India" | "US" | "EMEA" | "LATAM" | "All Regions">("India");
  const [newRuleName, setNewRuleName] = useState("");
  const [newRuleKind, setNewRuleKind] = useState<"pattern" | "protected">("pattern");
  const [newRuleSource, setNewRuleSource] = useState("OU=Workstations,OU=Pune,OU=India,DC=colgate,DC=com");
  const [newRuleTarget, setNewRuleTarget] = useState("OU=Business,OU=Pune,OU=India,DC=colgate,DC=com");

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastSeq = useRef(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const p2WrapRef = useRef<HTMLElement>(null);
  const p2ScrollRef = useRef<HTMLDivElement>(null);
  const p3ScrollRef = useRef<HTMLDivElement>(null);
  const p3PanelRef = useRef<HTMLElement>(null);

  const pushToast = useCallback((message: string, kind: "info" | "error" = "info") => {
    const id = String(++toastSeq.current);
    setToasts((prev) => [...prev, { id, message, kind }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const recordSessionEvent = useCallback(
    (kind: "SIGN-IN" | "PAGE" | "CLICK" | "PII-REVEAL" | "CHANGE" | "EXPORT", detail: string, actorOverride?: string) => {
      const actor = actorOverride || auth.username || "admin";
      const now = new Date().toTimeString().slice(0, 8);
      setSessionTrails((prev) => {
        const next = [...prev];
        if (next.length > 0) {
          next[0] = {
            ...next[0],
            actionsCount: next[0].actionsCount + (kind === "CHANGE" || kind === "EXPORT" ? 1 : 0),
            clicksCount: next[0].clicksCount + 1,
            events: [...next[0].events, { time: now, kind, detail, actor }],
          };
        }
        return next;
      });
    },
    [auth.username],
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    const onResize = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const tag = (document.activeElement as HTMLElement | null)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const viewportSupported = isViewportSupported(viewport.width, viewport.height);
  const layout = useMemo(
    () =>
      computeDisplayedWidths({
        viewportWidth: viewport.width,
        wideCollapsed,
        savedPanel1,
        savedPanel2,
      }),
    [viewport.width, wideCollapsed, savedPanel1, savedPanel2],
  );

  const prevCompactRef = useRef(layout.navUsesOverlay);
  useEffect(() => {
    if (prevCompactRef.current && !layout.navUsesOverlay) {
      setDrawerOpen(false);
    }
    prevCompactRef.current = layout.navUsesOverlay;
  }, [layout.navUsesOverlay]);

  useEffect(() => {
    const p2 = p2WrapRef.current as (HTMLDivElement & { inert: boolean }) | null;
    const p3 = p3PanelRef.current as (HTMLElement & { inert: boolean }) | null;
    const lock = layout.navUsesOverlay && drawerOpen;
    if (p2) p2.inert = lock;
    if (p3) p3.inert = lock;
  }, [layout.navUsesOverlay, drawerOpen]);

  async function handleDemoLogin(rawUser: string, rawPass: string) {
    const u = rawUser.trim().toLowerCase();
    if (!u || rawPass.trim() !== "demo") {
      return { ok: false, error: "Invalid demo credentials. Use admin / demo or admin2 / demo.", state: "invalid" };
    }
    if (u !== "admin" && u !== "admin2") {
      return { ok: false, error: `Unknown demo account "${rawUser}". Try admin or admin2.`, state: "invalid" };
    }
    const nextSubject = u === "admin2" ? "subj-admin-2" : "subj-admin-1";
    if (auth.subjectId && auth.subjectId !== nextSubject) {
      // Different identity resets workspace state to safe defaults (V2 Section 15)
      setDestination("home");
      setSearchQuery("");
      setSelectedByDest({
        home: "home-summary",
        tickets: "REQ-00148",
        rbac: "RBAC-01",
        "ou-mappings": "RULE-10",
        "system-config": "cfg-comm100",
        reports: "rpt-region",
      });
    }
    setAuth({
      status: "authenticated",
      subjectId: nextSubject,
      username: u,
      roleLabel: u === "admin2" ? "Second Admin (Approver)" : "Primary IT Admin",
    });
    setLoginUsername(u);
    setRecoveryCancelled(false);
    recordSessionEvent("SIGN-IN", `Signed in as ${u}`, u);
    pushToast(`Signed in as ${u} (${u === "admin2" ? "Approver" : "Primary Admin"})`);
    return { ok: true };
  }

  function startPanel1Resize(startX: number) {
    const orig = layout.displayedPanel1;
    function onMove(ev: MouseEvent) {
      setSavedPanel1(clampSavedPanel1(orig + (ev.clientX - startX)));
    }
    function onUp() {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    }
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }

  function startPanel2Resize(startX: number) {
    const orig = layout.displayedPanel2;
    function onMove(ev: MouseEvent) {
      setSavedPanel2(clampSavedPanel2(orig + (ev.clientX - startX)));
    }
    function onUp() {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    }
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }

  const projectMeta = useMemo(
    () => DEMO_PROJECTS.find((p) => p.id === activeProject) || DEMO_PROJECTS[0],
    [activeProject],
  );
  const visibleTickets = useMemo(
    () => (activeProject === "all" ? tickets : tickets.filter((t) => t.project === activeProject)),
    [activeProject, tickets],
  );
  const visibleRbac = useMemo(
    () => (activeProject === "all" ? rbacEntries : rbacEntries.filter((r) => r.projects.includes(activeProject))),
    [activeProject, rbacEntries],
  );
  const visibleRules = useMemo(
    () => (activeProject === "all" ? ouRules : ouRules.filter((r) => r.project === activeProject)),
    [activeProject, ouRules],
  );
  const visibleConnectors = useMemo(
    () => (activeProject === "all" ? connectors : connectors.filter((c) => c.projects.includes(activeProject))),
    [activeProject, connectors],
  );
  const visibleApprovals = useMemo(
    () =>
      activeProject === "all"
        ? pendingApprovals
        : pendingApprovals.filter((a) => a.project === "shared" || a.project === activeProject),
    [activeProject, pendingApprovals],
  );
  const visibleAudits = useMemo(
    () =>
      activeProject === "all"
        ? auditDiffs
        : auditDiffs.filter((a) => a.project === "shared" || a.project === activeProject),
    [activeProject, auditDiffs],
  );

  const streamItems = useMemo<StreamItem[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    const chip = chipByDest[destination] || "all";

    if (destination === "home") {
      const attnCount = visibleTickets.filter((t) => t.status === "ESCALATED" || t.status === "FAILED").length + visibleApprovals.length;
      const items: StreamItem[] = [
        {
          key: "home-summary",
          title: `${projectMeta.shortLabel} Executive Summary`,
          timestamp: "30d",
          metaLeft: `${projectMeta.totalMoves30d} cases · ${projectMeta.autoClosedPct}% auto-closed · ${projectMeta.medianSpeed} median`,
          badge1Text: projectMeta.badge,
          badge1Tone: "success",
        },
        {
          key: "home-regions",
          title: activeProject === "all" ? "Automations & Regional Breakdown" : "Regional Breakdown (India, US, EMEA, LATAM)",
          timestamp: activeProject === "all" ? "4 apps" : "4 regions",
          metaLeft: activeProject === "all" ? "AD Move · DriveFlow · SAP SSO · Chrome CGBS" : "India · US · EMEA · LATAM volumes",
          badge1Text: "CHART",
          badge1Tone: "primary",
        },
        {
          key: "home-attention",
          title: `Needs Attention (${attnCount})`,
          timestamp: "Action",
          metaLeft: `${visibleTickets.filter((t) => t.status === "ESCALATED" || t.status === "FAILED").length} escalated · ${visibleApprovals.length} approval waiting`,
          badge1Text: "ATTENTION",
          badge1Tone: attnCount > 0 ? "warning" : "neutral",
        },
      ];
      return items.filter((item) => {
        if (chip === "attention" && item.key !== "home-attention") return false;
        return !q || `${item.title} ${item.metaLeft}`.toLowerCase().includes(q);
      });
    }

    if (destination === "tickets") {
      return visibleTickets
        .filter((t) => {
          if (chip === "review" && t.status !== "ESCALATED" && t.status !== "FAILED") return false;
          if (chip === "completed" && t.status !== "COMPLETED") return false;
          if (chip === "blocked" && t.status !== "BLOCKED") return false;
          if (!q) return true;
          return `${t.id} ${t.projectLabel} ${t.hostname} ${t.requesterEmail} ${t.issueTitle} ${t.region}`.toLowerCase().includes(q);
        })
        .map((t) => ({
          key: t.id,
          title: t.issueTitle,
          timestamp: t.submittedAt,
          metaLeft: `${t.projectLabel} · ${t.id} · ${maskEmailAddress(t.requesterEmail)} · Eval ${t.evalScore}`,
          badge1Text: t.statusLabel,
          badge1Tone: t.status === "COMPLETED" ? "success" : t.status === "ESCALATED" ? "warning" : "danger",
        }));
    }

    if (destination === "rbac") {
      const sorted = [...visibleRbac].sort((a, b) => (a.category === b.category ? 0 : a.category === "included" ? -1 : 1));
      let lastCat = "";
      return sorted
        .filter((r) => {
          if (chip !== "all" && r.category !== chip) return false;
          return !q || `${r.name} ${r.role} ${r.scope} ${r.tags.join(" ")}`.toLowerCase().includes(q);
        })
        .map((r) => {
          const hdr = r.category !== lastCat ? (r.category === "included" ? "INCLUDED GROUPS (AUTHORIZED)" : "OVERRIDES & EXCLUDED") : undefined;
          lastCat = r.category;
          return {
            key: r.id,
            groupHeader: hdr,
            title: r.name,
            timestamp: `${r.memberCount} users`,
            metaLeft: `${r.role} · ${r.scope} · ${r.source}`,
            badge1Text: r.status.toUpperCase(),
            badge1Tone: r.status === "Active" ? "success" : "danger",
          };
        });
    }

    if (destination === "ou-mappings") {
      return visibleRules
        .filter((r) => {
          if (chip !== "all" && r.kind !== chip) return false;
          return !q || `${r.name} ${r.region} ${r.sourcePattern} ${r.targetDestination}`.toLowerCase().includes(q);
        })
        .map((r) => ({
          key: r.id,
          title: r.name,
          timestamp: `P${r.priority}`,
          metaLeft: `${r.region} · ${r.coveredOus} scope(s)`,
          badge1Text: r.kind === "protected" ? "BLOCK & ESCALATE" : "AUTO-FIX / MOVE",
          badge1Tone: r.kind === "protected" ? "danger" : "primary",
        }));
    }

    if (destination === "system-config") {
      const baseItems: StreamItem[] = [
        {
          key: "cfg-guardrails",
          groupHeader: "AUTOMATION SAFETY & APPROVAL",
          title: "Automation Master & Guardrails",
          timestamp: automationPaused ? "PAUSED" : "ACTIVE",
          metaLeft: "Endpoint/AD checks, Region isolation & Global Kill switch",
          badge1Text: automationPaused ? "PAUSED" : "ENFORCED",
          badge1Tone: automationPaused ? "warning" : "success",
        },
        {
          key: "cfg-approvals",
          title: "Waiting for Approval",
          timestamp: `${visibleApprovals.length} pending`,
          metaLeft: "Risky switches requiring second-admin (admin2) review",
          badge1Text: visibleApprovals.length > 0 ? "REVIEW" : "CLEAR",
          badge1Tone: visibleApprovals.length > 0 ? "warning" : "neutral",
        },
        ...visibleConnectors.map((c, idx) => ({
          key: c.id,
          groupHeader: idx === 0 ? "INTEGRATIONS & AUTHENTICATION" : undefined,
          title: c.title,
          timestamp: c.environment,
          metaLeft: `${c.authMethod} · ${c.scopes.length} scopes`,
          badge1Text: c.status.toUpperCase(),
          badge1Tone: (c.status === "Connected" || c.status === "Armed" ? "success" : "warning") as "success" | "warning",
        })),
        {
          key: "cfg-privacy",
          groupHeader: "GOVERNANCE & HISTORY",
          title: "Data Privacy & Retention",
          timestamp: retentionDays,
          metaLeft: "Masked PII emails, transcript retention & export guard",
          badge1Text: "GDPR",
          badge1Tone: "primary",
        },
        {
          key: "cfg-history",
          title: "Configuration History",
          timestamp: `${configVersions.length} versions`,
          metaLeft: "Saved parameter snapshots with diffs & rollback",
          badge1Text: "VERSIONED",
          badge1Tone: "neutral",
        },
        {
          key: "cfg-telemetry",
          groupHeader: "RUNTIME TELEMETRY & LOGS",
          title: "Runtime Telemetry & DB Health",
          timestamp: "14 ms avg",
          metaLeft: "HTTP route speeds, tool spans & PostgreSQL table counts",
          badge1Text: "HEALTHY",
          badge1Tone: "success",
        },
      ];

      return baseItems.filter((item) => {
        if (chip === "changed") {
          const isChanged = item.key === "cfg-comm100" || item.key === "cfg-approvals" || (item.key === "cfg-guardrails" && automationPaused);
          if (!isChanged) return false;
        }
        if (chip === "advanced" && item.key === "cfg-guardrails") return true;
        return !q || `${item.title} ${item.metaLeft}`.toLowerCase().includes(q);
      });
    }

    const rptItems: StreamItem[] = [
      {
        key: "rpt-region",
        groupHeader: "EXECUTIVE & OPERATIONS REPORTS",
        title: activeProject === "all" ? "Cross-App & Regional Auto-Close Report" : "Moves / Fixes by Region & Auto-Close Rate",
        timestamp: `${projectMeta.totalMoves30d} total`,
        metaLeft: `${projectMeta.shortLabel} outcome bar chart & CSV matrix`,
        badge1Text: "CHART",
        badge1Tone: "primary",
      },
      {
        key: "rpt-rbac",
        title: "RBAC & Eligibility Coverage",
        timestamp: `${visibleRbac.length} rules`,
        metaLeft: "Authorized groups vs explicit exclusions",
        badge1Text: "GOVERNANCE",
        badge1Tone: "neutral",
      },
      {
        key: "aud-diffs",
        groupHeader: "IMMUTABLE AUDIT LOGS",
        title: "Config & Ticket Diffs (Before -> After)",
        timestamp: `${visibleAudits.length} records`,
        metaLeft: "Read-only field change history across rules & config",
        badge1Text: "IMMUTABLE",
        badge1Tone: "success",
      },
      {
        key: "aud-sessions",
        title: "Chronological Admin Session Trail",
        timestamp: `${sessionTrails.length} days`,
        metaLeft: "Sign-ins, PII reveals, config edits & exports by day",
        badge1Text: "SESSION LOG",
        badge1Tone: "neutral",
      },
    ];
    return rptItems.filter((item) => {
      if (chip === "reports" && !item.key.startsWith("rpt-")) return false;
      if (chip === "audit" && !item.key.startsWith("aud-")) return false;
      return !q || `${item.title} ${item.metaLeft}`.toLowerCase().includes(q);
    });
  }, [
    destination,
    searchQuery,
    chipByDest,
    activeProject,
    projectMeta,
    visibleTickets,
    visibleApprovals,
    visibleRbac,
    visibleRules,
    automationPaused,
    visibleConnectors,
    retentionDays,
    configVersions,
    visibleAudits,
    sessionTrails,
  ]);

  const activeSelection = useMemo(() => {
    const cur = selectedByDest[destination];
    if (streamItems.some((s) => s.key === cur)) return cur;
    return streamItems[0]?.key || "";
  }, [selectedByDest, destination, streamItems]);

  function handleExportListCsv() {
    if (streamItems.length === 0) return;
    const cols: TableColumn<StreamItem>[] = [
      { key: "key", header: "ID", getDisplayValue: (r) => r.key },
      { key: "title", header: "Title", getDisplayValue: (r) => r.title },
      { key: "meta", header: "Details", getDisplayValue: (r) => r.metaLeft },
      { key: "status", header: "Status", getDisplayValue: (r) => r.badge1Text },
      { key: "ts", header: "Time", getDisplayValue: (r) => r.timestamp },
    ];
    const csv = buildCsvTableText(streamItems, cols);
    const filename = sanitizeFilename(DEST_LABELS[destination], "demo-list");
    triggerCsvDownload(filename, csv);
    recordSessionEvent("EXPORT", `Exported ${streamItems.length} rows from ${DEST_LABELS[destination]}`);
    pushToast(`Exported ${streamItems.length} rows (${filename})`);
  }

  const navSections: NavSectionConfig<DemoDest>[] = [
    {
      title: "Operations",
      items: [
        { id: "home", label: "Overview", icon: Home, count: visibleApprovals.length > 0 ? visibleApprovals.length : undefined },
        { id: "tickets", label: "All Tickets", icon: Inbox, count: visibleTickets.length },
      ],
    },
    {
      title: "Access & Safety",
      items: [
        { id: "rbac", label: "User Access (RBAC)", icon: Users, count: visibleRbac.length },
        { id: "ou-mappings", label: "Policies & Rules", icon: FolderGit2, count: visibleRules.length },
      ],
    },
    {
      title: "Config & Audit",
      items: [
        { id: "system-config", label: "System & Config", icon: SlidersHorizontal, count: visibleConnectors.length + 5 },
        { id: "reports", label: "Reports & Audit", icon: BarChart3, count: 4 },
      ],
    },
  ];

  const shellStyle = {
    "--activity-strip-height": automationPaused ? "32px" : "0px",
  } as React.CSSProperties;

  if (!viewportSupported) {
    return <SupportedViewportGate width={viewport.width} height={viewport.height} productName="AD Move Admin Demo" />;
  }

  return (
    <div className="enterprise-root" style={shellStyle}>
      {auth.status !== "authenticated" ? (
        <AuthModal
          mode={auth.status === "expired" ? "expired" : "initial"}
          username={loginUsername}
          onUsernameChange={setLoginUsername}
          onSubmitCredentials={handleDemoLogin}
          onCancelRecovery={() => setRecoveryCancelled(true)}
          onSignOut={() => {
            setAuth({ status: "anonymous", subjectId: null, username: "", roleLabel: "" });
            setRecoveryCancelled(false);
          }}
          cancelledState={recoveryCancelled}
          onReopenSignIn={() => setRecoveryCancelled(false)}
          appName="AD Move Admin Demo"
          accountHint="Demo sign-in: admin / demo (Primary) or admin2 / demo (Second Admin for approving risky changes)."
        />
      ) : (
        <>
          <DemoGlobalBar
            ref={menuToggleRef}
            activeProject={activeProject}
            onSelectProject={(proj) => {
              setActiveProject(proj);
              const meta = DEMO_PROJECTS.find((p) => p.id === proj);
              recordSessionEvent("PAGE", `Switched use-case preset to ${meta?.shortLabel || proj}`);
              pushToast(`Switched template view: ${meta?.name || proj}`);
            }}
            navUsesOverlay={layout.navUsesOverlay}
            drawerOpen={drawerOpen}
            onToggleDrawer={() => setDrawerOpen((o) => !o)}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchInputRef={searchInputRef}
            theme={theme}
            onToggleTheme={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
            operatorLabel={`${auth.username} · ${auth.username === "admin2" ? "Approver" : "Admin"}`}
            automationPaused={automationPaused}
            onToggleAutomationPaused={() => {
              const next = !automationPaused;
              setAutomationPaused(next);
              recordSessionEvent("CHANGE", next ? "Paused global AD automation" : "Resumed global AD automation");
              pushToast(next ? "Global automation paused" : "Global automation resumed");
            }}
            pendingApprovalCount={visibleApprovals.length}
            onOpenApprovals={() => {
              setDestination("system-config");
              setSelectedByDest((prev) => ({ ...prev, "system-config": "cfg-approvals" }));
            }}
            onOpenHelp={() => setHelpOpen(true)}
            onSimulateExpiry={() => {
              setAuth((a) => ({ ...a, status: "expired" }));
              setRecoveryCancelled(false);
            }}
            onSignOut={() => {
              setAuth({ status: "anonymous", subjectId: null, username: "", roleLabel: "" });
              setRecoveryCancelled(false);
            }}
          />

          {automationPaused && (
            <div className="activity-strip" role="status">
              <PauseCircle size={14} strokeWidth={2} aria-hidden="true" />
              <span>
                <strong>Automation Paused:</strong> Live AD relocations are halted globally. Incoming Comm100 requests queue in All Tickets until resumed.
              </span>
              <button
                type="button"
                className="btn btn-sm"
                style={{ marginLeft: "auto", height: "22px", fontSize: "11px" }}
                onClick={() => setAutomationPaused(false)}
              >
                Resume Automation
              </button>
            </div>
          )}

          <div className="workspace-row">
            <Panel1Nav
              activeDestination={destination}
              onSelectDestination={(dest) => {
                setDestination(dest);
                recordSessionEvent("PAGE", `Opened ${DEST_LABELS[dest]}`);
              }}
              sections={navSections}
              navUsesOverlay={layout.navUsesOverlay}
              displayedWidth={layout.displayedPanel1}
              wideCollapsed={wideCollapsed}
              onToggleWideCollapsed={() => setWideCollapsed((c) => !c)}
              drawerOpen={drawerOpen}
              onCloseDrawer={() => setDrawerOpen(false)}
              onStartSplitterDrag={startPanel1Resize}
              onSplitterKeyAdjust={(delta) => setSavedPanel1((w) => clampSavedPanel1(w + delta))}
              menuToggleRef={menuToggleRef}
            />

            {layout.navUsesOverlay && drawerOpen && (
              <div
                className="p1-drawer-backdrop"
                onClick={() => {
                  setDrawerOpen(false);
                  menuToggleRef.current?.focus();
                }}
                aria-hidden="true"
              />
            )}

            <section
              ref={p2WrapRef}
              className="panel-2"
              aria-label={DEST_LABELS[destination]}
              style={{ width: `${layout.displayedPanel2}px` }}
            >
              <div className="p2-header-stack">
                <header className="p2-context-header">
                  <div className="p2-title-wrap">
                    <h2 className="p2-title" style={{ margin: 0 }}>{DEST_LABELS[destination]}</h2>
                    <span className="p2-count tabular-nums">({streamItems.length})</span>
                  </div>
                  <div className="p2-trailing-actions">
                    {(destination === "rbac" || destination === "ou-mappings") && (
                      <span className="icon-slot">
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={destination === "rbac" ? "Add group or user" : "Add OU rule"}
                          title={destination === "rbac" ? "Add group or user" : "Add OU rule"}
                          onClick={() => setAddModal(destination === "rbac" ? "rbac" : "ou-rule")}
                        >
                          <Plus size={14} strokeWidth={2} aria-hidden="true" />
                        </button>
                      </span>
                    )}
                    <span className="icon-slot">
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Export filtered ${DEST_LABELS[destination]}`}
                        title="Export filtered list CSV"
                        disabled={streamItems.length === 0}
                        onClick={handleExportListCsv}
                      >
                        <Download size={14} strokeWidth={2} aria-hidden="true" />
                      </button>
                    </span>
                    {destination !== "reports" && (
                      <span className="icon-slot">
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="Refresh list"
                          title="Refresh demo state"
                          onClick={() => pushToast(`${DEST_LABELS[destination]} refreshed`)}
                        >
                          <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />
                        </button>
                      </span>
                    )}
                  </div>
                </header>

                <div className="p2-search-row">
                  <div className="p2-search-box">
                    <span className="p2-search-icon">
                      <Search size={14} strokeWidth={2} aria-hidden="true" />
                    </span>
                    <input
                      type="search"
                      className="p2-search-input"
                      aria-label={`Filter ${DEST_LABELS[destination]}`}
                      placeholder={destination === "system-config" ? "Search all settings..." : `Filter ${DEST_LABELS[destination].toLowerCase()}...`}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        className="p2-search-clear"
                        aria-label="Clear search"
                        onClick={() => setSearchQuery("")}
                      >
                        <X size={13} strokeWidth={2} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="p2-chip-bar" role="toolbar" aria-label="Quick filters">
                  {QUICK_CHIPS[destination].map((chip) => {
                    const active = (chipByDest[destination] || "all") === chip.id;
                    return (
                      <span key={chip.id} className="chip-slot">
                        <button
                          type="button"
                          className={`filter-chip ${active ? "active" : ""}`}
                          aria-pressed={active}
                          onClick={() => setChipByDest((prev) => ({ ...prev, [destination]: chip.id }))}
                        >
                          {chip.label}
                        </button>
                      </span>
                    );
                  })}
                  {(searchQuery || (chipByDest[destination] || "all") !== "all") && (
                    <span className="chip-slot">
                      <button
                        type="button"
                        className="filter-chip"
                        onClick={() => {
                          setSearchQuery("");
                          setChipByDest((prev) => ({ ...prev, [destination]: "all" }));
                        }}
                      >
                        <RotateCcw size={11} strokeWidth={2} aria-hidden="true" style={{ marginRight: "4px" }} />
                        Reset
                      </button>
                    </span>
                  )}
                </div>
              </div>

              <div ref={p2ScrollRef} className="p2-stream-scroll" role="listbox" aria-label={`${DEST_LABELS[destination]} items`}>
                {streamItems.length === 0 ? (
                  <div style={{ padding: "16px" }}>
                    <div className="state-banner">
                      <AlertCircle size={16} strokeWidth={2} aria-hidden="true" style={{ verticalAlign: "text-bottom", marginRight: "6px" }} />
                      No matching items for your current filter.
                    </div>
                  </div>
                ) : (
                  streamItems.map((item) => {
                    const selected = activeSelection === item.key;
                    return (
                      <div key={item.key}>
                        {item.groupHeader && <div className="demo-p2-group-header">{item.groupHeader}</div>}
                        <button
                          type="button"
                          role="option"
                          aria-selected={selected}
                          className="stream-row"
                          onClick={() => {
                            setSelectedByDest((prev) => ({ ...prev, [destination]: item.key }));
                            recordSessionEvent("CLICK", `Selected ${item.key} (${item.title})`);
                          }}
                        >
                          <div className="stream-line-1">
                            <span className="stream-title">{item.title}</span>
                            <span className="stream-time tabular-nums">{item.timestamp}</span>
                          </div>
                          <div className="stream-line-2">
                            <span className="stream-meta">{item.metaLeft}</span>
                            <span className={`status-badge ${item.badge1Tone}`}>{item.badge1Text}</span>
                          </div>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            <div className="splitter-seam">
              <button
                type="button"
                className="splitter-hit"
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize list panel"
                tabIndex={0}
                onMouseDown={(e) => {
                  e.preventDefault();
                  startPanel2Resize(e.clientX);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowLeft") setSavedPanel2((w) => clampSavedPanel2(w - 20));
                  if (e.key === "ArrowRight") setSavedPanel2((w) => clampSavedPanel2(w + 20));
                }}
              />
            </div>

            <main ref={p3PanelRef} className="panel-3" aria-label="Detail workspace">
              <DemoUiDetail
                activeProject={activeProject}
                projectMeta={projectMeta}
                destination={destination}
                selectedKey={activeSelection}
                scrollRef={p3ScrollRef}
                currentUser={auth.username}
                automationPaused={automationPaused}
                onToggleAutomationPaused={() => setAutomationPaused((p) => !p)}
                tickets={visibleTickets}
                onUpdateTicket={(id, updater) => setTickets((prev) => prev.map((t) => (t.id === id ? updater(t) : t)))}
                onOpenTicket={(id) => {
                  setDestination("tickets");
                  setSelectedByDest((prev) => ({ ...prev, tickets: id }));
                }}
                onOpenApprovals={() => {
                  setDestination("system-config");
                  setSelectedByDest((prev) => ({ ...prev, "system-config": "cfg-approvals" }));
                }}
                rbacEntries={visibleRbac}
                onUpdateRbac={(id, updater) => setRbacEntries((prev) => prev.map((r) => (r.id === id ? updater(r) : r)))}
                onOpenAddRbac={() => setAddModal("rbac")}
                ouRules={visibleRules}
                onUpdateOuRule={(id, updater) => setOuRules((prev) => prev.map((r) => (r.id === id ? updater(r) : r)))}
                onOpenAddOuRule={() => setAddModal("ou-rule")}
                connectors={visibleConnectors}
                onUpdateConnector={(id, updater) => setConnectors((prev) => prev.map((c) => (c.id === id ? updater(c) : c)))}
                pendingApprovals={visibleApprovals}
                onResolveApproval={(aprId, approve) => {
                  const target = pendingApprovals.find((p) => p.id === aprId);
                  if (!target) return;
                  if (approve && auth.username === target.requestedBy) {
                    pushToast("Sign in as second admin (admin2) to approve your own change.", "error");
                    return;
                  }
                  setPendingApprovals((prev) => prev.filter((p) => p.id !== aprId));
                  if (approve) {
                    setGuardDisabledOnly(false);
                    setConfigVersions((prev) => [
                      {
                        version: `Version ${prev.length + 1} (current)`,
                        savedAt: "Just now",
                        actor: auth.username,
                        note: `Approved ${target.settingTitle}`,
                        diffs: [{ field: target.settingTitle, before: target.beforeVal, after: target.afterVal }],
                      },
                      ...prev.map((v) => ({ ...v, version: v.version.replace(" (current)", "") })),
                    ]);
                  }
                  recordSessionEvent("CHANGE", `${approve ? "Approved" : "Rejected"} ${target.settingTitle}`);
                  pushToast(approve ? `Approved by ${auth.username} & applied` : "Pending change rejected");
                }}
                guardDisabledOnly={guardDisabledOnly}
                onRequestGuardDisabledChange={(val) => {
                  setPendingApprovals((prev) => [
                    {
                      id: `APR-0${prev.length + 2}`,
                      project: activeProject === "all" ? "shared" : activeProject,
                      settingKey: "guardDisabledOnly",
                      settingTitle: `${projectMeta.shortLabel} · Disabled / Online Pre-Check Guardrail`,
                      requestedBy: auth.username,
                      requestedAt: "Just now",
                      beforeVal: guardDisabledOnly ? "ON" : "OFF",
                      afterVal: val ? "ON" : "OFF (Risk Warning)",
                      reason: "Admin requested safety guardrail modification; queued for second-admin approval.",
                    },
                    ...prev,
                  ]);
                  recordSessionEvent("CHANGE", "Queued Guardrail toggle for second-admin approval");
                  pushToast("Risky guardrail change queued in Waiting for Approval (needs admin2)");
                }}
                guardRegionIso={guardRegionIso}
                onToggleGuardRegionIso={() => {
                  const next = !guardRegionIso;
                  setGuardRegionIso(next);
                  pushToast(`Cross-Region Isolation ${next ? "enabled" : "disabled"}`);
                }}
                retentionDays={retentionDays}
                onChangeRetentionDays={setRetentionDays}
                configVersions={configVersions}
                onRollbackVersion={(ver) => {
                  pushToast(`Rolled back configuration snapshot to ${ver}`);
                  recordSessionEvent("CHANGE", `Rolled back config to ${ver}`);
                }}
                auditDiffs={visibleAudits}
                onRecordAudit={(entry) => setAuditDiffs((prev) => [entry, ...prev])}
                sessionTrails={sessionTrails}
                onRecordSessionEvent={recordSessionEvent}
                onToast={pushToast}
              />
            </main>
          </div>
        </>
      )}

      {helpOpen && (
        <OutlookModalCard
          title="How This General Automation Template Works"
          subtitle="Unified V2 Console combining best UX from DriveFlow, SAP SSO, Chrome CGBS & AD Move."
          titleId="demo-help-title"
          onClose={() => setHelpOpen(false)}
          footer={
            <button type="button" className="btn btn-primary" onClick={() => setHelpOpen(false)}>
              Got it
            </button>
          }
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "12px", lineHeight: 1.5 }}>
            <div><strong>Project / Use-Case Switcher (Top Left):</strong> View <strong>All Projects</strong> together as one platform console, or filter live to <strong>AD Move</strong>, <strong>DriveFlow (O: Drive)</strong>, <strong>SAP SSO</strong>, or <strong>Chrome (CGBS)</strong>.</div>
            <div><strong>From SAP SSO Admin (UI 2):</strong> Dual-Admin sign-in (<code>admin</code> / <code>admin2</code> with password <code>demo</code>), <em>&ldquo;If you change it:&rdquo;</em> warnings, Waiting for Approval queue, Config Version Rollback, masked PII Reveal, and Executive KPIs.</div>
            <div><strong>From Ritu&rsquo;s Chrome UI (UI 3):</strong> Standardized Connector &amp; Auth cards with Capabilities &amp; Scope chips, global <strong>Pause Automation</strong> switch, Ticket Eval Scorecard, Smart Copy, and Included/Excluded access tags.</div>
            <div><strong>From DriveFlow Admin (UI 1):</strong> Inline <strong>Show</strong> secret toggle, red <strong>Why It Failed</strong> callout, per-step copy, Comm100 concurrent/monthly cap limits, and <strong>Before -&gt; After</strong> Audit Diff table.</div>
            <div><strong>From AD Move Console:</strong> Searchable Domain Resource Browser (AD Folders / Shared Drives / Playbooks), <strong>Test Rule Precedence</strong> dry-run simulator, and Outlook-style modal add cards.</div>
          </div>
        </OutlookModalCard>
      )}

      {addModal === "rbac" && (
        <OutlookModalCard
          title="Add Authorized Group or User"
          subtitle="Pick a role and regional scope (clean modal keeps Panel 3 safe on cancel)."
          titleId="add-rbac-title"
          onClose={() => setAddModal("none")}
          footer={
            <>
              <button type="button" className="btn" onClick={() => setAddModal("none")}>Cancel</button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const name = newRbacName.trim() || `SG-Helpdesk-${newRbacScope}-Custom`;
                  const id = `RBAC-0${rbacEntries.length + 1}`;
                  setRbacEntries((prev) => [
                    ...prev,
                    {
                      id,
                      projects: activeProject === "all" ? ["ad-move", "driveflow", "sap-sso", "chrome"] : [activeProject],
                      name,
                      kind: "group",
                      category: "included",
                      source: "Active Directory",
                      role: newRbacRole,
                      scope: newRbacScope,
                      status: "Active",
                      memberCount: 12,
                      permissions: [`Allow ${projectMeta.shortLabel}`],
                      tags: [projectMeta.shortLabel],
                      members: [],
                    },
                  ]);
                  setSelectedByDest((prev) => ({ ...prev, rbac: id }));
                  setNewRbacName("");
                  setAddModal("none");
                  pushToast(`Added ${name} (${newRbacScope})`);
                }}
              >
                Add to RBAC
              </button>
            </>
          }
        >
          <div className="form-field">
            <label className="form-label" htmlFor="demo-rbac-name">AD Group Name or Email</label>
            <input
              id="demo-rbac-name"
              className="form-input"
              placeholder="e.g. SG-Helpdesk-LATAM-L2"
              value={newRbacName}
              onChange={(e) => setNewRbacName(e.target.value)}
            />
          </div>
          <div className="kv-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="demo-rbac-role">Role</label>
              <select id="demo-rbac-role" className="form-select" value={newRbacRole} onChange={(e) => setNewRbacRole(e.target.value as "Requester" | "Admin" | "Auditor")}>
                <option value="Requester">Requester</option>
                <option value="Admin">Admin</option>
                <option value="Auditor">Auditor</option>
              </select>
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="demo-rbac-scope">Regional Scope</label>
              <select id="demo-rbac-scope" className="form-select" value={newRbacScope} onChange={(e) => setNewRbacScope(e.target.value as "India" | "US" | "EMEA" | "LATAM" | "All Regions")}>
                <option value="India">India</option>
                <option value="US">US</option>
                <option value="EMEA">EMEA</option>
                <option value="LATAM">LATAM</option>
                <option value="All Regions">All Regions</option>
              </select>
            </div>
          </div>
        </OutlookModalCard>
      )}

      {addModal === "ou-rule" && (
        <OutlookModalCard
          title={`New ${projectMeta.shortLabel} Policy or Safety Guardrail`}
          subtitle="Define either an auto-remediation/move rule or a protected block guardrail."
          titleId="add-rule-title"
          onClose={() => setAddModal("none")}
          footer={
            <>
              <button type="button" className="btn" onClick={() => setAddModal("none")}>Cancel</button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const id = `RULE-${ouRules.length + 11}`;
                  const name = newRuleName.trim() || (newRuleKind === "protected" ? "New Protected Safety Guardrail" : `${projectMeta.shortLabel} Custom Auto-Rule`);
                  setOuRules((prev) => [
                    ...prev,
                    {
                      id,
                      project: activeProject === "all" ? "ad-move" : activeProject,
                      name,
                      kind: newRuleKind,
                      priority: newRuleKind === "protected" ? 3 : 20,
                      region: "All Regions",
                      sourcePattern: newRuleSource,
                      targetDestination: newRuleKind === "protected" ? "Escalate to All Tickets (INC-*)" : newRuleTarget,
                      includeSubtree: true,
                      enabled: true,
                      coveredOus: 1,
                    },
                  ]);
                  setSelectedByDest((prev) => ({ ...prev, "ou-mappings": id }));
                  setNewRuleName("");
                  setAddModal("none");
                  pushToast(`Added ${name}`);
                }}
              >
                Save Rule
              </button>
            </>
          }
        >
          <div className="form-field">
            <label className="form-label" htmlFor="demo-rule-name">Rule Name</label>
            <input id="demo-rule-name" className="form-input" placeholder="e.g. Auto-Fix Chrome Profile Crash -> Step 1" value={newRuleName} onChange={(e) => setNewRuleName(e.target.value)} />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="demo-rule-kind">Action When Matched</label>
            <select id="demo-rule-kind" className="form-select" value={newRuleKind} onChange={(e) => setNewRuleKind(e.target.value as "pattern" | "protected")}>
              <option value="pattern">Auto-Execute Action / Move</option>
              <option value="protected">Block Automation &amp; Escalate to Support Queue</option>
            </select>
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="demo-rule-src">Trigger / Source Pattern</label>
            <input id="demo-rule-src" className="form-input" value={newRuleSource} onChange={(e) => setNewRuleSource(e.target.value)} />
          </div>
          {newRuleKind === "pattern" && (
            <div className="form-field">
              <label className="form-label" htmlFor="demo-rule-dst">Target Action / Business OU</label>
              <input id="demo-rule-dst" className="form-input" value={newRuleTarget} onChange={(e) => setNewRuleTarget(e.target.value)} />
            </div>
          )}
        </OutlookModalCard>
      )}

      <ToastRegion toasts={toasts} onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />
    </div>
  );
}
