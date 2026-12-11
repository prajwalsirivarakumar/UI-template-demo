import { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Database,
  Download,
  Eye,
  EyeOff,
  FlaskConical,
  FolderTree,
  Lock,
  PauseCircle,
  PlayCircle,
  Plus,
  RefreshCw,
  RotateCcw,
  Shield,
  ShieldAlert,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import { OutlookModalCard } from "@shared/components/OutlookModalCard";
import { buildCsvTableText, sanitizeFilename, TableColumn, triggerCsvDownload } from "@shared/utils/presentationExport";
import {
  AuditDiffEntry,
  AUTOMATION_VOLUME_ROLLUP,
  ConfigVersionItem,
  DEMO_AD_FOLDERS,
  DemoConnectorConfig,
  DemoDest,
  DemoOuRule,
  DemoProjectId,
  DemoProjectMeta,
  DemoRbacEntry,
  DemoTicket,
  maskEmailAddress,
  PendingApprovalItem,
  SessionTrailDay,
} from "../data/demoUiData";

export interface DemoUiDetailProps {
  activeProject: DemoProjectId;
  projectMeta: DemoProjectMeta;
  destination: DemoDest;
  selectedKey: string;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  currentUser: string;
  automationPaused: boolean;
  onToggleAutomationPaused: () => void;
  tickets: DemoTicket[];
  onUpdateTicket: (id: string, updater: (prev: DemoTicket) => DemoTicket) => void;
  onOpenTicket: (id: string) => void;
  onOpenApprovals: () => void;
  rbacEntries: DemoRbacEntry[];
  onUpdateRbac: (id: string, updater: (prev: DemoRbacEntry) => DemoRbacEntry) => void;
  onOpenAddRbac: () => void;
  ouRules: DemoOuRule[];
  onUpdateOuRule: (id: string, updater: (prev: DemoOuRule) => DemoOuRule) => void;
  onOpenAddOuRule: () => void;
  connectors: DemoConnectorConfig[];
  onUpdateConnector: (id: string, updater: (prev: DemoConnectorConfig) => DemoConnectorConfig) => void;
  pendingApprovals: PendingApprovalItem[];
  onResolveApproval: (aprId: string, approve: boolean) => void;
  guardDisabledOnly: boolean;
  onRequestGuardDisabledChange: (val: boolean) => void;
  guardRegionIso: boolean;
  onToggleGuardRegionIso: () => void;
  retentionDays: string;
  onChangeRetentionDays: (val: string) => void;
  configVersions: ConfigVersionItem[];
  onRollbackVersion: (version: string) => void;
  auditDiffs: AuditDiffEntry[];
  onRecordAudit: (entry: AuditDiffEntry) => void;
  sessionTrails: SessionTrailDay[];
  onRecordSessionEvent: (
    kind: "SIGN-IN" | "PAGE" | "CLICK" | "PII-REVEAL" | "CHANGE" | "EXPORT",
    detail: string,
    actorOverride?: string,
  ) => void;
  onToast: (message: string, kind?: "info" | "error") => void;
}

type TicketTab = "overview" | "transcript" | "trace" | "visitor" | "raw" | "audit";
type RbacTab = "overview" | "members";

function badgeClassForTicketStatus(status: DemoTicket["status"]) {
  if (status === "COMPLETED") return "status-badge success";
  if (status === "ESCALATED") return "status-badge warning";
  return "status-badge danger";
}

function badgeClassForStep(status: string) {
  if (status === "SOLVED") return "status-badge success";
  if (status === "ESCALATED" || status === "SKIPPED") return "status-badge warning";
  return "status-badge danger";
}

export function DemoUiDetail(props: DemoUiDetailProps) {
  const {
    activeProject,
    projectMeta,
    destination,
    selectedKey,
    scrollRef,
    currentUser,
    automationPaused,
    onToggleAutomationPaused,
    tickets,
    onUpdateTicket,
    onOpenTicket,
    onOpenApprovals,
    rbacEntries,
    onUpdateRbac,
    onOpenAddRbac,
    ouRules,
    onUpdateOuRule,
    onOpenAddOuRule,
    connectors,
    onUpdateConnector,
    pendingApprovals,
    onResolveApproval,
    guardDisabledOnly,
    onRequestGuardDisabledChange,
    guardRegionIso,
    onToggleGuardRegionIso,
    retentionDays,
    onChangeRetentionDays,
    configVersions,
    onRollbackVersion,
    auditDiffs,
    onRecordAudit,
    sessionTrails,
    onRecordSessionEvent,
    onToast,
  } = props;

  const [ticketTab, setTicketTab] = useState<TicketTab>("overview");
  const [revealedTicketIds, setRevealedTicketIds] = useState<Record<string, boolean>>({});
  const [rbacTab, setRbacTab] = useState<RbacTab>("overview");
  const [newTagInput, setNewTagInput] = useState("");
  const [effectiveAccessOpen, setEffectiveAccessOpen] = useState(false);
  const [effectiveLookupEmail, setEffectiveLookupEmail] = useState("priya.rao@colgate.com");

  const [adBrowserOpen, setAdBrowserOpen] = useState(false);
  const [adRegionFilter, setAdRegionFilter] = useState("All");
  const [adSearch, setAdSearch] = useState("");
  const [precedenceOpen, setPrecedenceOpen] = useState(false);
  const [precedenceDn, setPrecedenceDn] = useState("CN=WS-MUM-402,OU=Workstations,OU=Mumbai,OU=India,DC=colgate,DC=com");

  const [revealedSecretIds, setRevealedSecretIds] = useState<Record<string, boolean>>({});
  const [testingConnId, setTestingConnId] = useState<string | null>(null);
  const [expandedVersion, setExpandedVersion] = useState<string>("Version 3 (current)");

  async function copyText(label: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* fallback no-op in non-HTTPS contexts */
    }
    onRecordSessionEvent("CLICK", `Copied ${label}`);
    onToast(`Copied ${label} to clipboard`);
  }

  function evaluateEffectiveAccess(emailInput: string) {
    const email = emailInput.trim().toLowerCase();
    if (!email) {
      return { allowed: false, verdict: "INVALID", detail: "Enter a Colgate user email address to evaluate." };
    }
    const excludedMatch = rbacEntries.find(
      (r) =>
        r.category === "excluded" &&
        r.status === "Active" &&
        (r.name.toLowerCase() === email || r.tags.some((t) => t.toLowerCase() === email)),
    );
    if (excludedMatch) {
      return {
        allowed: false,
        verdict: "BLOCKED BY OVERRIDE / EXCLUSION",
        detail: `Matched rule "${excludedMatch.name}" (${excludedMatch.source}). Access denied despite AD group memberships.`,
      };
    }
    if (email.includes("locked")) {
      return {
        allowed: false,
        verdict: "BLOCKED (LOCKED / DISABLED)",
        detail: "Requester identity flag is disabled or locked in Active Directory.",
      };
    }
    const memberGroup = rbacEntries.find(
      (r) =>
        r.category === "included" &&
        r.status === "Active" &&
        (r.members.some((m) => m.email.toLowerCase() === email) || email.endsWith("@colgate.com")),
    );
    if (memberGroup) {
      const matchedExplicit = rbacEntries.find(
        (r) => r.category === "included" && r.status === "Active" && r.members.some((m) => m.email.toLowerCase() === email),
      );
      const grp = matchedExplicit || memberGroup;
      return {
        allowed: true,
        verdict: `AUTHORIZED (${grp.role.toUpperCase()} · ${grp.scope})`,
        detail: `Eligible via "${grp.name}" (${grp.source}). Permissions: ${grp.permissions.join(", ")}.`,
      };
    }
    return {
      allowed: false,
      verdict: "NOT AUTHORIZED",
      detail: "No matching included AD/Okta group or override found for this email.",
    };
  }

  function evaluatePrecedenceDn(dn: string) {
    const clean = dn.trim().toLowerCase();
    const sorted = [...ouRules].filter((r) => r.enabled).sort((a, b) => a.priority - b.priority);
    for (const rule of sorted) {
      const folderToken = rule.sourcePattern.replace(/\*/g, "").trim();
      if (folderToken.includes("::")) {
        const keyParts = folderToken.split("::").map((p) => p.trim().toLowerCase()).filter(Boolean);
        if (keyParts.length > 0 && keyParts.every((seg) => clean.includes(seg))) {
          return { rule, blocked: rule.kind === "protected" };
        }
      }
      const parts = folderToken
        .split("/")
        .map((p) => p.trim())
        .filter(Boolean);
      const matched = parts.length > 0 && parts.every((seg) => clean.includes(seg.toLowerCase()));
      if (matched) {
        return { rule, blocked: rule.kind === "protected" };
      }
    }
    return null;
  }

  const regionalStats = useMemo(
    () => [
      { region: "India", total: 184, autoClosed: 162, escalated: 14, blocked: 8, pct: 88 },
      { region: "US", total: 126, autoClosed: 103, escalated: 15, blocked: 8, pct: 82 },
      { region: "EMEA", total: 72, autoClosed: 57, escalated: 10, blocked: 5, pct: 79 },
      { region: "LATAM", total: 30, autoClosed: 23, escalated: 5, blocked: 2, pct: 76 },
    ],
    [],
  );

  // =========================================================================
  // 1. HOME / EXECUTIVE OVERVIEW
  // =========================================================================
  if (destination === "home") {
    const reviewTickets = tickets.filter((t) => t.status === "ESCALATED" || t.status === "FAILED");
    return (
      <div className="p3-split-body">
        <div className="p3-toolbar p3-toolbar-wrap">
          <div className="p3-toolbar-left">
            <h1 className="p3-title">
              {selectedKey === "home-regions"
                ? activeProject === "all"
                  ? "Automations & Regional Auto-Close Breakdown"
                  : `${projectMeta.shortLabel} · Regional Breakdown`
                : selectedKey === "home-attention"
                  ? `${projectMeta.shortLabel} · Needs Attention Queue`
                  : `${projectMeta.name}`}
            </h1>
            <span className="status-badge success">{projectMeta.badge}</span>
          </div>
          <div className="p3-toolbar-actions">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                onToggleAutomationPaused();
              }}
            >
              {automationPaused ? <PlayCircle size={14} strokeWidth={2} /> : <PauseCircle size={14} strokeWidth={2} />}
              <span>{automationPaused ? "Resume Automation" : "Pause Automation"}</span>
            </button>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => onOpenTicket(reviewTickets[0]?.id || "REQ-00148")}>
              <AlertTriangle size={14} strokeWidth={2} />
              <span>Review Escalations ({reviewTickets.length})</span>
            </button>
          </div>
        </div>

        <div className="p3-scroll-owner" ref={scrollRef}>
          {(selectedKey === "home-summary" || !selectedKey) && (
            <>
              <div className="p3-section">
                <div className="p3-section-header">
                  <h2 className="p3-section-title">30-Day Automation Performance</h2>
                  <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>{projectMeta.subtitle}</span>
                </div>
                <div className="demo-kpi-strip">
                  <div className="demo-kpi-cell">
                    <div className="demo-kpi-label">Total Automation Cases</div>
                    <div className="demo-kpi-value">{projectMeta.totalMoves30d}</div>
                  </div>
                  <div className="demo-kpi-cell">
                    <div className="demo-kpi-label">Auto-Resolved &amp; Closed</div>
                    <div className="demo-kpi-value" style={{ color: "var(--intent-success)" }}>
                      {projectMeta.autoClosedPct}%
                    </div>
                  </div>
                  <div className="demo-kpi-cell">
                    <div className="demo-kpi-label">Escalated / Failed</div>
                    <div className="demo-kpi-value" style={{ color: "var(--intent-warning)" }}>
                      {reviewTickets.length} open
                    </div>
                  </div>
                  <div className="demo-kpi-cell">
                    <div className="demo-kpi-label">Safety Policy Blocks</div>
                    <div className="demo-kpi-value" style={{ color: "var(--intent-danger)" }}>
                      {projectMeta.blockedPct}%
                    </div>
                  </div>
                  <div className="demo-kpi-cell">
                    <div className="demo-kpi-label">Median Execution Speed</div>
                    <div className="demo-kpi-value">{projectMeta.medianSpeed}</div>
                  </div>
                </div>
              </div>

              <div className="p3-section">
                <div className="p3-section-header">
                  <h2 className="p3-section-title">Recent Ticket Activity</h2>
                  <button type="button" className="btn btn-sm" onClick={() => onOpenTicket(tickets[0]?.id || "REQ-00148")}>
                    Open Full Ticket Stream
                  </button>
                </div>
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Request</th>
                        {activeProject === "all" && <th>App</th>}
                        <th>Target Asset</th>
                        <th>Trigger / Outcome Path</th>
                        <th>Status</th>
                        <th>Eval</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tickets.map((t) => (
                        <tr key={t.id}>
                          <td style={{ whiteSpace: "nowrap", fontWeight: 600 }}>{t.id}</td>
                          {activeProject === "all" && (
                            <td style={{ whiteSpace: "nowrap" }}>
                              <span className="status-badge neutral">{t.projectLabel}</span>
                            </td>
                          )}
                          <td style={{ whiteSpace: "nowrap" }}>{t.hostname}</td>
                          <td style={{ wordBreak: "break-word", fontSize: "11px", color: "var(--text-secondary)" }}>
                            {t.sourceOu.replace(/,/g, ", ")} -&gt; {t.targetOu.replace(/,/g, ", ")}
                          </td>
                          <td>
                            <span className={badgeClassForTicketStatus(t.status)}>{t.statusLabel}</span>
                          </td>
                          <td>{t.evalScore}</td>
                          <td>
                            <button type="button" className="btn btn-sm" onClick={() => onOpenTicket(t.id)}>
                              Inspect
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {(selectedKey === "home-regions" || selectedKey === "home-summary") && (
            <>
              {activeProject === "all" && (
                <div className="p3-section">
                  <div className="p3-section-header">
                    <h2 className="p3-section-title">Volume &amp; Auto-Close Rate by Automation Project (All 4 Teams)</h2>
                    <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Unified template comparison</span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {AUTOMATION_VOLUME_ROLLUP.map((a) => (
                      <div key={a.project} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "165px", fontSize: "12px", fontWeight: 600 }}>{a.label}</div>
                        <div className="demo-bar-track" aria-label={`${a.label} ${a.autoClosedPct}% auto-closed`}>
                          <div className="demo-bar-fill" style={{ width: `${a.autoClosedPct}%` }} />
                        </div>
                        <div style={{ width: "195px", fontSize: "11px", color: "var(--text-secondary)", textAlign: "right" }}>
                          {a.total} cases · {a.autoClosedPct}% auto · {a.medianSpeed}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="p3-section">
                <div className="p3-section-header">
                  <h2 className="p3-section-title">Regional Volume &amp; Auto-Close Rate</h2>
                  <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Last 30 days</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {regionalStats.map((r) => (
                    <div key={r.region} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div style={{ width: "68px", fontSize: "12px", fontWeight: 600 }}>{r.region}</div>
                      <div className="demo-bar-track" aria-label={`${r.region} ${r.pct}% auto-closed`}>
                        <div className="demo-bar-fill" style={{ width: `${r.pct}%` }} />
                      </div>
                      <div style={{ width: "185px", fontSize: "11px", color: "var(--text-secondary)", textAlign: "right" }}>
                        {r.total} cases · {r.pct}% auto-closed
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {(selectedKey === "home-attention" || selectedKey === "home-summary") && (
            <div className="p3-section">
              <div className="p3-section-header">
                <h2 className="p3-section-title">Needs Attention (Escalated Issues & Dual-Admin Approvals)</h2>
                <span className="status-badge warning">{reviewTickets.length + pendingApprovals.length} OPEN</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {reviewTickets.map((t) => (
                  <div key={t.id} className="demo-step-row">
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: "13px" }}>
                        {t.id} · {t.hostname} ({t.region})
                      </div>
                      <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "2px" }}>
                        {t.whyFailed || t.whatHappened}
                      </div>
                    </div>
                    <button type="button" className="btn btn-sm" onClick={() => onOpenTicket(t.id)}>
                      Open Ticket
                    </button>
                  </div>
                ))}
                {pendingApprovals.map((apr) => (
                  <div key={apr.id} className="demo-step-row">
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: "13px" }}>
                        {apr.id} · Dual-Admin Approval Waiting ({apr.requestedBy})
                      </div>
                      <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "2px" }}>
                        {apr.settingTitle}: {apr.beforeVal} -&gt; {apr.afterVal}
                      </div>
                    </div>
                    <button type="button" className="btn btn-sm btn-primary" onClick={onOpenApprovals}>
                      Review Approval
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. ALL TICKETS
  // =========================================================================
  if (destination === "tickets") {
    const ticket = tickets.find((t) => t.id === selectedKey) || tickets[0];
    if (!ticket) {
      return (
        <div className="p3-scroll-owner" ref={scrollRef}>
          <div className="state-banner">No tickets match the current filter.</div>
        </div>
      );
    }
    const isEmailRevealed = Boolean(revealedTicketIds[ticket.id]);
    const displayEmail = isEmailRevealed ? ticket.requesterEmail : maskEmailAddress(ticket.requesterEmail);
    const ticketAuditRows = auditDiffs.filter(
      (a) =>
        a.target.includes(ticket.id) ||
        a.target.includes(ticket.hostname) ||
        a.actor.toLowerCase() === ticket.requesterEmail.toLowerCase(),
    );

    const smartCopyText = [
      `[${ticket.id}] ${ticket.issueTitle} (${ticket.statusLabel})`,
      `Requester: ${ticket.requesterName} (${displayEmail}) | Region: ${ticket.region}`,
      `Route: ${ticket.sourceOu} -> ${ticket.targetOu}`,
      `Summary: ${ticket.whatHappened}`,
      ticket.whyFailed ? `Failure/Escalation Reason: ${ticket.whyFailed}` : null,
      `Eval Score: ${ticket.evalScore} | ITSM Ticket: ${ticket.escalationTicketId || "N/A"} | Queue: ${ticket.assignedQueue}`,
    ]
      .filter(Boolean)
      .join("\n");

    return (
      <div className="p3-split-body">
        <div className="p3-toolbar p3-toolbar-wrap">
          <div className="p3-toolbar-left">
            <h1 className="p3-title">{ticket.issueTitle}</h1>
            <span className={badgeClassForTicketStatus(ticket.status)}>{ticket.statusLabel}</span>
            <span className="status-badge neutral">Eval {ticket.evalScore}</span>
          </div>
          <div className="p3-toolbar-actions">
            <button type="button" className="btn btn-sm" onClick={() => void copyText("Smart Summary", smartCopyText)}>
              <Sparkles size={14} strokeWidth={2} />
              <span>Smart Copy</span>
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                onUpdateTicket(ticket.id, (prev) => ({
                  ...prev,
                  evalScore: prev.status === "COMPLETED" ? "4/4" : "3/4",
                  evalChecks: prev.evalChecks.map((chk, idx) =>
                    idx === 0 ? { ...chk, passed: true, score: "PASS", details: `${chk.details} · Re-verified by ${currentUser}` } : chk,
                  ),
                }));
                onRecordSessionEvent("CLICK", `Re-ran Eval checks on ${ticket.id}`);
                onToast(`Re-ran Eval checks on ${ticket.id}`);
              }}
            >
              <RefreshCw size={14} strokeWidth={2} />
              <span>Re-run Eval</span>
            </button>
            {ticket.status !== "COMPLETED" && (
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => {
                  onUpdateTicket(ticket.id, (prev) => ({
                    ...prev,
                    status: "COMPLETED",
                    statusLabel: "AUTO-CLOSED",
                    whyFailed: undefined,
                    whatHappened: `${prev.whatHappened} Admin ${currentUser} completed manual verification and auto-closed tracking ticket.`,
                  }));
                  onRecordAudit({
                    id: `AUD-${Math.floor(1100 + Math.random() * 800)}`,
                    project: ticket.project,
                    action: `Resolved & Closed ${ticket.id}`,
                    category: "Ticket",
                    actor: currentUser,
                    timestamp: new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC",
                    target: `${ticket.id} · ${ticket.hostname}`,
                    summary: `Manual operator close in Demo UI for ${ticket.hostname}.`,
                    diffs: [
                      { field: "Ticket Status", before: ticket.statusLabel, after: "AUTO-CLOSED" },
                      { field: "Queue", before: ticket.assignedQueue, after: "Resolved" },
                    ],
                  });
                  onRecordSessionEvent("CHANGE", `Marked ${ticket.id} resolved & closed`);
                  onToast(`${ticket.id} marked resolved & closed`);
                }}
              >
                <CheckCircle2 size={14} strokeWidth={2} />
                <span>Mark Resolved &amp; Close</span>
              </button>
            )}
          </div>
        </div>

        <div className="p3-tabs" role="tablist" aria-label="Ticket views">
          {(
            [
              { id: "overview", label: "Overview" },
              { id: "transcript", label: `Transcript (${ticket.transcript.length})` },
              { id: "trace", label: `Trace & Checks (${ticket.steps.length})` },
              { id: "visitor", label: "Visitor & Context" },
              { id: "raw", label: "Raw Webhooks & JSON" },
              { id: "audit", label: "Audit Timeline" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={ticketTab === t.id}
              className="p3-tab"
              onClick={() => {
                setTicketTab(t.id);
                onRecordSessionEvent("CLICK", `Viewed ${t.label} tab on ${ticket.id}`);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p3-scroll-owner" ref={scrollRef}>
          {ticketTab === "overview" && (
            <>
              <div className="p3-section">
                <div className="p3-section-header">
                  <h2 className="p3-section-title">What Happened (Plain-English Summary)</h2>
                  <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                    {ticket.submittedAt} · {ticket.durationLabel}
                  </span>
                </div>
                <div className="demo-what-happened">{ticket.whatHappened}</div>
                {ticket.whyFailed && (
                  <div className="demo-why-failed" role="alert">
                    <strong>Why It Stopped / Escalated:</strong> {ticket.whyFailed}
                  </div>
                )}
              </div>

              <div className="p3-section">
                <div className="p3-section-header">
                  <h2 className="p3-section-title">Ticket Metadata &amp; PII Masking</h2>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      const next = !isEmailRevealed;
                      setRevealedTicketIds((prev) => ({ ...prev, [ticket.id]: next }));
                      onRecordSessionEvent("PII-REVEAL", `${next ? "Revealed" : "Masked"} requester email on ${ticket.id}`);
                    }}
                  >
                    {isEmailRevealed ? <EyeOff size={14} strokeWidth={2} /> : <Eye size={14} strokeWidth={2} />}
                    <span>{isEmailRevealed ? "Hide Email" : "Reveal Email"}</span>
                  </button>
                </div>
                <div className="kv-grid">
                  <div className="kv-field">
                    <div className="kv-label">Requester</div>
                    <div className="kv-value">
                      {ticket.requesterName} ({displayEmail})
                    </div>
                  </div>
                  <div className="kv-field">
                    <div className="kv-label">Target Asset / Case ID</div>
                    <div className="kv-value">
                      {ticket.hostname} · {ticket.objectGuid}
                    </div>
                  </div>
                  <div className="kv-field">
                    <div className="kv-label">Source Trigger / Location</div>
                    <div className="kv-value">{ticket.sourceOu}</div>
                  </div>
                  <div className="kv-field">
                    <div className="kv-label">Target Outcome / Escalation</div>
                    <div className="kv-value">{ticket.targetOu}</div>
                  </div>
                  <div className="kv-field">
                    <div className="kv-label">ITSM Tracking Ticket</div>
                    <div className="kv-value">{ticket.escalationTicketId || "None"}</div>
                  </div>
                  <div className="kv-field">
                    <div className="kv-label">Assigned Queue</div>
                    <div className="kv-value">{ticket.assignedQueue}</div>
                  </div>
                </div>
              </div>

              <div className="p3-section">
                <div className="p3-section-header">
                  <h2 className="p3-section-title">Workflow Step Cards (Steps 1–4)</h2>
                  <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Click Copy on any step for L2 escalation notes</span>
                </div>
                <div className="demo-step-list">
                  {ticket.steps.map((s) => (
                    <div
                      key={s.step}
                      className={`demo-step-row ${s.status === "FAILED" || s.status === "BLOCKED" ? "is-failed" : ""}`}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <span style={{ fontWeight: 700, fontSize: "12px" }}>
                            {s.step}: {s.label}
                          </span>
                          <span className={badgeClassForStep(s.status)}>{s.status}</span>
                          <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>{s.durationMs} ms</span>
                        </div>
                        <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "4px" }}>{s.summary}</div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => void copyText(`${s.step} Summary`, `${s.step} (${s.label}) [${s.status}]: ${s.summary}`)}
                      >
                        <Copy size={14} strokeWidth={2} />
                        <span>Copy</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p3-section">
                <div className="p3-section-header">
                  <h2 className="p3-section-title">Automated Eval Scorecard ({ticket.evalScore})</h2>
                  <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Built-in quality &amp; policy grader</span>
                </div>
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Check</th>
                        <th>Result</th>
                        <th>Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ticket.evalChecks.map((c) => (
                        <tr key={c.name}>
                          <td style={{ fontWeight: 600 }}>{c.name}</td>
                          <td>
                            <span className={`status-badge ${c.passed ? "success" : "danger"}`}>{c.score}</span>
                          </td>
                          <td>{c.details}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {ticketTab === "transcript" && (
            <div className="p3-section">
              <div className="p3-section-header">
                <h2 className="p3-section-title">Comm100 Conversation Transcript</h2>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() =>
                    void copyText(
                      "Transcript",
                      ticket.transcript.map((m) => `[${m.time}] ${m.sender}: ${m.text}`).join("\n"),
                    )
                  }
                >
                  <Copy size={14} strokeWidth={2} />
                  <span>Copy Transcript</span>
                </button>
              </div>
              <div className="transcript-list">
                {ticket.transcript.map((m, idx) => (
                  <div key={idx} className="transcript-row">
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                      <strong style={{ color: m.sender === "Bot" ? "var(--intent-primary)" : "var(--text-primary)" }}>
                        {m.sender}
                      </strong>
                      <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>{m.time}</span>
                    </div>
                    <div>{m.text}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {ticketTab === "trace" && (
            <div className="p3-section">
              <div className="p3-section-header">
                <h2 className="p3-section-title">Execution Span &amp; Guardrail Trace</h2>
                <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>End-to-end backend verification</span>
              </div>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Step</th>
                      <th>Phase</th>
                      <th>Verdict</th>
                      <th>Latency</th>
                      <th>Evidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ticket.steps.map((s) => (
                      <tr key={s.step}>
                        <td style={{ fontWeight: 600 }}>{s.step}</td>
                        <td>{s.label}</td>
                        <td>
                          <span className={badgeClassForStep(s.status)}>{s.status}</span>
                        </td>
                        <td>{s.durationMs} ms</td>
                        <td>{s.summary}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {ticketTab === "visitor" && (
            <div className="p3-section">
              <div className="p3-section-header">
                <h2 className="p3-section-title">Comm100 Visitor Identity &amp; Session Parameters</h2>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    const next = !isEmailRevealed;
                    setRevealedTicketIds((prev) => ({ ...prev, [ticket.id]: next }));
                    onRecordSessionEvent("PII-REVEAL", `${next ? "Revealed" : "Masked"} visitorInfo.email on ${ticket.id}`);
                  }}
                >
                  {isEmailRevealed ? <EyeOff size={14} strokeWidth={2} /> : <Eye size={14} strokeWidth={2} />}
                  <span>{isEmailRevealed ? "Hide Email" : "Reveal PII"}</span>
                </button>
              </div>
              <div className="kv-grid">
                {ticket.visitorParams.map((p) => {
                  const val = p.key.toLowerCase().includes("email") && !isEmailRevealed ? maskEmailAddress(p.value) : p.value;
                  return (
                    <div key={p.key} className="kv-field">
                      <div className="kv-label">{p.key}</div>
                      <div className="kv-value">{val}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {ticketTab === "raw" && (
            <div className="p3-section">
              <div className="p3-section-header">
                <h2 className="p3-section-title">Inbound Comm100 &amp; Backend JSON Payload</h2>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => void copyText("Raw Webhook JSON", JSON.stringify(ticket.rawWebhook, null, 2))}
                >
                  <Copy size={14} strokeWidth={2} />
                  <span>Copy JSON</span>
                </button>
              </div>
              <pre className="code-block">{JSON.stringify(ticket.rawWebhook, null, 2)}</pre>
            </div>
          )}

          {ticketTab === "audit" && (
            <div className="p3-section">
              <div className="p3-section-header">
                <h2 className="p3-section-title">Ticket Audit History (Immutable)</h2>
                <span className="status-badge neutral">READ-ONLY</span>
              </div>
              {ticketAuditRows.length === 0 ? (
                <div className="state-banner">
                  Initial dispatch recorded at {ticket.submittedAt}. No manual admin modifications yet.
                </div>
              ) : (
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Timestamp</th>
                        <th>Actor</th>
                        <th>Action</th>
                        <th>Changes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ticketAuditRows.map((a) => (
                        <tr key={a.id}>
                          <td>{a.timestamp}</td>
                          <td>{a.actor}</td>
                          <td style={{ fontWeight: 600 }}>{a.action}</td>
                          <td>
                            {a.diffs.map((d, i) => (
                              <div key={i}>
                                <strong>{d.field}:</strong> {d.before} -&gt; {d.after}
                              </div>
                            ))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. USER ACCESS (RBAC)
  // =========================================================================
  if (destination === "rbac") {
    const entry = rbacEntries.find((r) => r.id === selectedKey) || rbacEntries[0];
    if (!entry) {
      return (
        <div className="p3-scroll-owner" ref={scrollRef}>
          <div className="state-banner">No RBAC entries match the current search.</div>
        </div>
      );
    }
    const scopes: DemoRbacEntry["scope"][] = ["India", "US", "EMEA", "LATAM", "All Regions"];
    const effectiveEval = evaluateEffectiveAccess(effectiveLookupEmail);

    return (
      <div className="p3-split-body">
        <div className="p3-toolbar p3-toolbar-wrap">
          <div className="p3-toolbar-left">
            <h1 className="p3-title">{entry.name}</h1>
            <span className={`status-badge ${entry.status === "Active" ? "success" : "danger"}`}>{entry.status.toUpperCase()}</span>
            <span className="status-badge neutral">{entry.role}</span>
          </div>
          <div className="p3-toolbar-actions">
            <button type="button" className="btn btn-sm" onClick={() => setEffectiveAccessOpen(true)}>
              <UserCheck size={14} strokeWidth={2} />
              <span>Effective Access Preview</span>
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                const nextStatus = entry.status === "Active" ? "Disabled" : "Active";
                onUpdateRbac(entry.id, (prev) => ({ ...prev, status: nextStatus }));
                onRecordAudit({
                  id: `AUD-${Math.floor(1100 + Math.random() * 800)}`,
                  project: activeProject === "all" ? "shared" : activeProject,
                  action: `${nextStatus === "Active" ? "Enabled" : "Disabled"} RBAC Rule`,
                  category: "Access",
                  actor: currentUser,
                  timestamp: new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC",
                  target: entry.name,
                  summary: `Toggled rule status in RBAC matrix.`,
                  diffs: [{ field: "Rule Status", before: entry.status, after: nextStatus }],
                });
                onToast(`${entry.name} is now ${nextStatus}`);
              }}
            >
              <span>{entry.status === "Active" ? "Disable Rule" : "Enable Rule"}</span>
            </button>
            <button type="button" className="btn btn-sm btn-primary" onClick={onOpenAddRbac}>
              <Plus size={14} strokeWidth={2} />
              <span>Add Group / User</span>
            </button>
          </div>
        </div>

        <div className="p3-tabs" role="tablist" aria-label="RBAC tabs">
          <button
            type="button"
            role="tab"
            aria-selected={rbacTab === "overview"}
            className="p3-tab"
            onClick={() => setRbacTab("overview")}
          >
            Overview &amp; Region Scope
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={rbacTab === "members"}
            className="p3-tab"
            onClick={() => setRbacTab("members")}
          >
            Members ({entry.members.length})
          </button>
        </div>

        <div className="p3-scroll-owner" ref={scrollRef}>
          {rbacTab === "overview" ? (
            <>
              <div className="p3-section">
                <div className="p3-section-header">
                  <h2 className="p3-section-title">Rule Binding &amp; Regional Scope</h2>
                  <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>{entry.source}</span>
                </div>
                <div className="kv-grid">
                  <div className="kv-field">
                    <div className="kv-label">Category</div>
                    <div className="kv-value">{entry.category === "included" ? "Included (Authorized)" : "Explicit Exclusion / Override"}</div>
                  </div>
                  <div className="kv-field">
                    <div className="kv-label">Role Granted</div>
                    <div className="kv-value">{entry.role}</div>
                  </div>
                  <div className="kv-field">
                    <div className="kv-label">Permissions</div>
                    <div className="kv-value">{entry.permissions.join(", ")}</div>
                  </div>
                  <div className="kv-field">
                    <div className="kv-label">Directory Count</div>
                    <div className="kv-value">{entry.memberCount} accounts</div>
                  </div>
                </div>

                <div style={{ marginTop: "14px" }}>
                  <div className="form-label">Active Region Scope (click to switch)</div>
                  <div className="demo-scope-grid">
                    {scopes.map((sc) => (
                      <button
                        key={sc}
                        type="button"
                        className={`demo-scope-chip ${entry.scope === sc ? "active" : ""}`}
                        onClick={() => {
                          if (entry.scope === sc) return;
                          onUpdateRbac(entry.id, (prev) => ({ ...prev, scope: sc }));
                          onRecordAudit({
                            id: `AUD-${Math.floor(1100 + Math.random() * 800)}`,
                            project: activeProject === "all" ? "shared" : activeProject,
                            action: "Updated RBAC Region Scope",
                            category: "Access",
                            actor: currentUser,
                            timestamp: new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC",
                            target: entry.name,
                            summary: `Updated scope from ${entry.scope} to ${sc}.`,
                            diffs: [{ field: "Region Scope", before: entry.scope, after: sc }],
                          });
                          onToast(`Scope updated to ${sc} for ${entry.name}`);
                        }}
                      >
                        {sc}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p3-section">
                <div className="p3-section-header">
                  <h2 className="p3-section-title">Tag Chips &amp; Exclusion Overrides</h2>
                  <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Click × to remove or add a user email/tag below</span>
                </div>
                <div className="demo-scope-grid" style={{ marginBottom: "12px" }}>
                  {entry.tags.map((tag) => (
                    <span key={tag} className="demo-tag-chip">
                      <span>{tag}</span>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Remove ${tag}`}
                        style={{ width: "16px", height: "16px" }}
                        onClick={() => {
                          onUpdateRbac(entry.id, (prev) => ({
                            ...prev,
                            tags: prev.tags.filter((t) => t !== tag),
                          }));
                          onToast(`Removed tag "${tag}"`);
                        }}
                      >
                        <X size={12} strokeWidth={2} />
                      </button>
                    </span>
                  ))}
                </div>
                <div style={{ display: "flex", gap: "8px", maxWidth: "440px" }}>
                  <input
                    className="form-input"
                    style={{ flex: 1 }}
                    placeholder="Add email or tag (e.g., vendor.temp@colgate.com)..."
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      const clean = newTagInput.trim();
                      if (!clean) return;
                      onUpdateRbac(entry.id, (prev) => ({
                        ...prev,
                        tags: prev.tags.includes(clean) ? prev.tags : [...prev.tags, clean],
                      }));
                      setNewTagInput("");
                      onToast(`Added tag "${clean}"`);
                    }}
                  >
                    Add Chip
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="p3-section">
              <div className="p3-section-header">
                <h2 className="p3-section-title">Resolved Members in {entry.name}</h2>
                <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Synced sample from Samba AD / Okta SCIM</span>
              </div>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Display Name</th>
                      <th>Email (SSO Identity)</th>
                      <th>Department</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entry.members.map((m) => (
                      <tr key={m.email}>
                        <td style={{ fontWeight: 600 }}>{m.name}</td>
                        <td>{m.email}</td>
                        <td>{m.department}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {effectiveAccessOpen && (
          <OutlookModalCard
            title="Effective Access Lookup (Dry-Run)"
            subtitle="Test which RBAC rule or explicit exclusion applies to a requester email before they chat."
            titleId="effective-access-modal"
            onClose={() => setEffectiveAccessOpen(false)}
            footer={
              <button type="button" className="btn btn-sm" onClick={() => setEffectiveAccessOpen(false)}>
                Close
              </button>
            }
          >
            <div className="form-field">
              <label className="form-label" htmlFor="effective-email-input">
                Requester Email
              </label>
              <input
                id="effective-email-input"
                className="form-input"
                value={effectiveLookupEmail}
                onChange={(e) => setEffectiveLookupEmail(e.target.value)}
              />
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "14px" }}>
              <button type="button" className="btn btn-sm" onClick={() => setEffectiveLookupEmail("priya.rao@colgate.com")}>
                Sample: Priya (Authorized)
              </button>
              <button type="button" className="btn btn-sm" onClick={() => setEffectiveLookupEmail("intern.temp@colgate.com")}>
                Sample: Blocked Exclusion
              </button>
              <button type="button" className="btn btn-sm" onClick={() => setEffectiveLookupEmail("locked@colgate.com")}>
                Sample: Locked User
              </button>
            </div>
            <div className={`state-banner ${effectiveEval.allowed ? "success" : "danger"}`}>
              <div style={{ fontWeight: 700, fontSize: "12px" }}>{effectiveEval.verdict}</div>
              <div style={{ fontSize: "12px", marginTop: "4px" }}>{effectiveEval.detail}</div>
            </div>
          </OutlookModalCard>
        )}
      </div>
    );
  }

  // =========================================================================
  // 4. POLICIES, RULES & GUARDRAILS (AD / DRIVEFLOW / SAP SSO / CHROME)
  // =========================================================================
  if (destination === "ou-mappings") {
    const rule = ouRules.find((r) => r.id === selectedKey) || ouRules[0];
    if (!rule) {
      return (
        <div className="p3-scroll-owner" ref={scrollRef}>
          <div className="state-banner">No policy rules match the current filter.</div>
        </div>
      );
    }
    const projectResources = DEMO_AD_FOLDERS.filter((f) => activeProject === "all" || f.project === activeProject);
    const filteredFolders = projectResources.filter((f) => {
      if (adRegionFilter !== "All" && f.region !== adRegionFilter) return false;
      const q = adSearch.trim().toLowerCase();
      return !q || `${f.pathLabel} ${f.dn} ${f.site}`.toLowerCase().includes(q);
    });
    const precedenceResult = evaluatePrecedenceDn(precedenceDn);

    return (
      <div className="p3-split-body">
        <div className="p3-toolbar p3-toolbar-wrap">
          <div className="p3-toolbar-left">
            <h1 className="p3-title">{rule.name}</h1>
            <span className={`status-badge ${rule.kind === "protected" ? "danger" : "primary"}`}>
              {rule.kind === "protected" ? "BLOCK & ESCALATE" : "AUTO-FIX / MOVE"}
            </span>
            <span className="status-badge neutral">P{rule.priority}</span>
          </div>
          <div className="p3-toolbar-actions">
            <button type="button" className="btn btn-sm" onClick={() => setAdBrowserOpen(true)}>
              <FolderTree size={14} strokeWidth={2} />
              <span>Browse Resources ({projectResources.length})</span>
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setPrecedenceDn(projectMeta.precedenceSamples[0]?.value || precedenceDn);
                setPrecedenceOpen(true);
              }}
            >
              <FlaskConical size={14} strokeWidth={2} />
              <span>Test Rule Precedence</span>
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                onUpdateOuRule(rule.id, (prev) => ({ ...prev, enabled: !prev.enabled }));
                onToast(`${rule.name} ${rule.enabled ? "disabled" : "enabled"}`);
              }}
            >
              <span>{rule.enabled ? "Disable Rule" : "Enable Rule"}</span>
            </button>
            <button type="button" className="btn btn-sm btn-primary" onClick={onOpenAddOuRule}>
              <Plus size={14} strokeWidth={2} />
              <span>New Rule</span>
            </button>
          </div>
        </div>

        <div className="p3-scroll-owner" ref={scrollRef}>
          <div className="state-banner">
            <strong>Priority Execution Order ({projectMeta.policySectionTitle}):</strong> Safety &amp; Protected Guardrails (
            <strong>P1–P9</strong>) always run <strong>before</strong> Auto-Fix / Pattern Rules (<strong>P10+</strong>) so restricted
            servers, kiosks, Basis accounts, or executive vaults are never touched automatically.
          </div>

          <div className="p3-section">
            <div className="p3-section-header">
              <h2 className="p3-section-title">Rule Configuration</h2>
              <span className={`status-badge ${rule.enabled ? "success" : "danger"}`}>{rule.enabled ? "ACTIVE" : "DISABLED"}</span>
            </div>
            <div className="kv-grid">
              <div className="kv-field">
                <div className="kv-label">Rule Type</div>
                <div className="kv-value">
                  {rule.kind === "protected" ? "Protected Guardrail (Always Block & Escalate)" : "Auto-Remediation / Pattern Route"}
                </div>
              </div>
              <div className="kv-field">
                <div className="kv-label">Priority &amp; Coverage</div>
                <div className="kv-value">
                  Priority {rule.priority} · {rule.includeSubtree ? "Includes child scopes" : "Exact match only"}
                </div>
              </div>
              <div className="kv-field">
                <div className="kv-label">Trigger / Source Pattern</div>
                <div className="kv-value">{rule.sourcePattern}</div>
              </div>
              <div className="kv-field">
                <div className="kv-label">Target Action / Destination</div>
                <div className="kv-value">{rule.targetDestination}</div>
              </div>
            </div>
          </div>

          <div className="p3-section">
            <div className="p3-section-header">
              <h2 className="p3-section-title">Synced Domain Resources Snapshot</h2>
              <button type="button" className="btn btn-sm" onClick={() => setAdBrowserOpen(true)}>
                Open Resource Picker
              </button>
            </div>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Region</th>
                    <th>Resource Path / Playbook</th>
                    <th>Type</th>
                  </tr>
                </thead>
                <tbody>
                  {projectResources.slice(0, 6).map((f) => (
                    <tr key={f.dn}>
                      <td>{f.region}</td>
                      <td>{f.pathLabel}</td>
                      <td>
                        <span
                          className={`status-badge ${
                            f.type === "PROTECTED" ? "danger" : f.type === "BUSINESS OU" ? "primary" : "neutral"
                          }`}
                        >
                          {f.type}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {adBrowserOpen && (
          <OutlookModalCard
            title={projectMeta.resourceBrowserTitle}
            subtitle={`Pick a resource or playbook to bind into "${rule.name}" without manual typing.`}
            titleId="ad-browser-modal"
            wide
            onClose={() => setAdBrowserOpen(false)}
            footer={
              <button type="button" className="btn btn-sm" onClick={() => setAdBrowserOpen(false)}>
                Done
              </button>
            }
          >
            <div style={{ display: "flex", gap: "8px", marginBottom: "12px", flexWrap: "wrap" }}>
              <select
                className="form-select"
                aria-label="Filter AD folders by region"
                value={adRegionFilter}
                onChange={(e) => setAdRegionFilter(e.target.value)}
              >
                <option value="All">All Regions</option>
                <option value="India">India</option>
                <option value="US">US</option>
                <option value="EMEA">EMEA</option>
                <option value="LATAM">LATAM</option>
                <option value="System">System</option>
              </select>
              <input
                className="form-input"
                style={{ flex: 1, minWidth: "200px" }}
                placeholder="Search AD path or DN..."
                value={adSearch}
                onChange={(e) => setAdSearch(e.target.value)}
              />
            </div>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Folder Path</th>
                    <th>Type</th>
                    <th>Apply to {rule.id}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFolders.map((f) => (
                    <tr key={f.dn}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{f.pathLabel}</div>
                        <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{f.dn}</div>
                      </td>
                      <td>
                        <span
                          className={`status-badge ${
                            f.type === "PROTECTED" ? "danger" : f.type === "BUSINESS OU" ? "primary" : "neutral"
                          }`}
                        >
                          {f.type}
                        </span>
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => {
                              onUpdateOuRule(rule.id, (prev) => ({ ...prev, sourcePattern: f.pathLabel }));
                              onToast(`Set Source on ${rule.id} to ${f.pathLabel}`);
                              setAdBrowserOpen(false);
                            }}
                          >
                            Use Source
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm"
                            disabled={rule.kind === "protected" || f.type === "PROTECTED"}
                            onClick={() => {
                              onUpdateOuRule(rule.id, (prev) => ({ ...prev, targetDestination: f.pathLabel }));
                              onToast(`Set Target on ${rule.id} to ${f.pathLabel}`);
                              setAdBrowserOpen(false);
                            }}
                          >
                            Use Target
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </OutlookModalCard>
        )}

        {precedenceOpen && (
          <OutlookModalCard
            title={`Test Rule Precedence (${projectMeta.shortLabel})`}
            subtitle="Simulate which policy catches an incoming trigger first (P1-P9 Guardrails always beat P10+ Auto-Rules)."
            titleId="precedence-modal"
            onClose={() => setPrecedenceOpen(false)}
            footer={
              <button type="button" className="btn btn-sm" onClick={() => setPrecedenceOpen(false)}>
                Close
              </button>
            }
          >
            <div className="form-field">
              <label className="form-label" htmlFor="test-dn-input">
                Computer DN / Trigger Signature
              </label>
              <input
                id="test-dn-input"
                className="form-input"
                value={precedenceDn}
                onChange={(e) => setPrecedenceDn(e.target.value)}
              />
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "14px" }}>
              {projectMeta.precedenceSamples.map((smp) => (
                <button key={smp.label} type="button" className="btn btn-sm" onClick={() => setPrecedenceDn(smp.value)}>
                  {smp.label}
                </button>
              ))}
            </div>
            {precedenceResult ? (
              <div className={`state-banner ${precedenceResult.blocked ? "danger" : "success"}`}>
                <div style={{ fontWeight: 700, fontSize: "12px" }}>
                  {precedenceResult.blocked
                    ? `BLOCKED & ESCALATED by P${precedenceResult.rule.priority}: ${precedenceResult.rule.name}`
                    : `AUTO-RULE MATCHED by P${precedenceResult.rule.priority}: ${precedenceResult.rule.name}`}
                </div>
                <div style={{ fontSize: "12px", marginTop: "4px" }}>
                  Destination / Action: {precedenceResult.rule.targetDestination}
                </div>
              </div>
            ) : (
              <div className="state-banner warning">No enabled rule matched this trigger. Bot will safely ask or escalate.</div>
            )}
          </OutlookModalCard>
        )}
      </div>
    );
  }

  // =========================================================================
  // 5. SYSTEM & CONFIG
  // =========================================================================
  if (destination === "system-config") {
    if (selectedKey === "cfg-approvals") {
      return (
        <div className="p3-split-body">
          <div className="p3-toolbar p3-toolbar-wrap">
            <div className="p3-toolbar-left">
              <h1 className="p3-title">Waiting for Second-Admin Approval</h1>
              <span className={`status-badge ${pendingApprovals.length > 0 ? "warning" : "success"}`}>
                {pendingApprovals.length} PENDING
              </span>
            </div>
            <div className="p3-toolbar-actions">
              <span style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
                Signed in as: <strong>{currentUser}</strong>
              </span>
            </div>
          </div>
          <div className="p3-scroll-owner" ref={scrollRef}>
            <div className="state-banner">
              <strong>Dual-Admin Safety Rule:</strong> Risky switches (like disabling the Disabled-Computer check) enter this queue and
              must be approved or rejected by a <strong>different</strong> administrator (for example, sign in as <code>admin2</code> if{" "}
              <code>admin</code> requested it).
            </div>

            {pendingApprovals.length === 0 ? (
              <div className="p3-section">
                <div className="state-banner success">No settings are currently waiting for second-admin approval.</div>
              </div>
            ) : (
              pendingApprovals.map((apr) => {
                const sameActor = currentUser.toLowerCase() === apr.requestedBy.toLowerCase();
                return (
                  <div key={apr.id} className="p3-section">
                    <div className="p3-section-header">
                      <h2 className="p3-section-title">
                        {apr.id} · {apr.settingTitle}
                      </h2>
                      <span className="status-badge warning">REQUESTED BY {apr.requestedBy.toUpperCase()}</span>
                    </div>
                    <div className="kv-grid" style={{ marginBottom: "12px" }}>
                      <div className="kv-field">
                        <div className="kv-label">Current Safe Value (Before)</div>
                        <div className="kv-value">{apr.beforeVal}</div>
                      </div>
                      <div className="kv-field">
                        <div className="kv-label">Proposed Change (After)</div>
                        <div className="kv-value">{apr.afterVal}</div>
                      </div>
                    </div>
                    <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginBottom: "12px" }}>
                      <strong>Reason:</strong> {apr.reason} · <em>{apr.requestedAt}</em>
                    </div>
                    {sameActor && (
                      <div className="demo-impact-hint" style={{ marginBottom: "12px" }}>
                        <strong>Dual-Admin Enforcement:</strong> You signed in as <code>{currentUser}</code>, who submitted{" "}
                        {apr.id}. Click the user switch icon (or Sign Out) in the top bar and sign in with{" "}
                        <strong>admin2 / demo</strong> to Approve or Reject this request.
                      </div>
                    )}
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        disabled={sameActor}
                        onClick={() => onResolveApproval(apr.id, true)}
                      >
                        <CheckCircle2 size={14} strokeWidth={2} />
                        <span>Approve &amp; Apply Change</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        disabled={sameActor}
                        onClick={() => onResolveApproval(apr.id, false)}
                      >
                        <X size={14} strokeWidth={2} />
                        <span>Reject Request</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      );
    }

    if (selectedKey === "cfg-guardrails") {
      return (
        <div className="p3-split-body">
          <div className="p3-toolbar p3-toolbar-wrap">
            <div className="p3-toolbar-left">
              <h1 className="p3-title">Automation Master &amp; Safety Guardrails</h1>
              <span className={`status-badge ${automationPaused ? "warning" : "success"}`}>
                {automationPaused ? "PAUSED" : "ACTIVE"}
              </span>
            </div>
            <div className="p3-toolbar-actions">
              <button type="button" className="btn btn-sm btn-primary" onClick={onToggleAutomationPaused}>
                {automationPaused ? <PlayCircle size={14} strokeWidth={2} /> : <PauseCircle size={14} strokeWidth={2} />}
                <span>{automationPaused ? "Resume Automation" : "Pause Automation"}</span>
              </button>
            </div>
          </div>

          <div className="p3-scroll-owner" ref={scrollRef}>
            <div className="p3-section">
              <div className="p3-section-header">
                <h2 className="p3-section-title">1. Automation Kill Switch</h2>
                <span className={`status-badge ${automationPaused ? "warning" : "success"}`}>
                  {automationPaused ? "PAUSED" : "RUNNING"}
                </span>
              </div>
              <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: 0 }}>
                Immediately stops the automated AD Move bot from moving any computer accounts across all regions without disabling this
                Admin Console.
              </p>
              <div className="demo-impact-hint">
                <strong>If you change it:</strong> When Paused, incoming Comm100 chats automatically open an ITSM incident for L2 IT
                instead of performing LDAPS moves.
              </div>
            </div>

            <div className="p3-section">
              <div className="p3-section-header">
                <h2 className="p3-section-title">2. Strict Disabled-Computer-Only Check (Dual-Admin Guarded)</h2>
                <span className={`status-badge ${guardDisabledOnly ? "success" : "danger"}`}>
                  {guardDisabledOnly ? "STRICT ON" : "OVERRIDE OFF"}
                </span>
              </div>
              <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: 0 }}>
                Ensures only computer objects marked Disabled in Active Directory (`userAccountControl` disabled bit) can be relocated.
              </p>
              <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "8px" }}>
                <button
                  type="button"
                  className={`btn btn-sm ${guardDisabledOnly ? "btn-danger" : "btn-primary"}`}
                  onClick={() => onRequestGuardDisabledChange(!guardDisabledOnly)}
                >
                  <ShieldAlert size={14} strokeWidth={2} />
                  <span>{guardDisabledOnly ? "Request Turning Off (Requires admin2)" : "Re-Enable Strict Disabled Check"}</span>
                </button>
              </div>
              <div className="demo-impact-hint">
                <strong>If you change it:</strong> Turning this off lets the bot move recently active laptops if HR termination sync is
                delayed. A second admin approval (`APR-01`) is required before it activates.
              </div>
            </div>

            <div className="p3-section">
              <div className="p3-section-header">
                <h2 className="p3-section-title">3. Cross-Region Move Isolation</h2>
                <span className={`status-badge ${guardRegionIso ? "success" : "warning"}`}>
                  {guardRegionIso ? "ISOLATED" : "ALLOW CROSS-REGION"}
                </span>
              </div>
              <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: 0 }}>
                Blocks requesters scoped to India from relocating computer objects residing in US, EMEA, or LATAM OUs.
              </p>
              <button type="button" className="btn btn-sm" onClick={onToggleGuardRegionIso}>
                {guardRegionIso ? "Allow Cross-Region Escalation Override" : "Restore Strict Region Isolation"}
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (selectedKey === "cfg-privacy") {
      return (
        <div className="p3-split-body">
          <div className="p3-toolbar p3-toolbar-wrap">
            <div className="p3-toolbar-left">
              <h1 className="p3-title">Data Privacy, PII Masking &amp; Retention</h1>
              <span className="status-badge primary">GDPR / SOC2</span>
            </div>
          </div>
          <div className="p3-scroll-owner" ref={scrollRef}>
            <div className="p3-section">
              <div className="p3-section-header">
                <h2 className="p3-section-title">Retention Window &amp; Automatic Redaction</h2>
                <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Applies to transcripts &amp; visitor webhooks</span>
              </div>
              <div className="form-field" style={{ maxWidth: "320px" }}>
                <label className="form-label" htmlFor="retention-select">
                  Chat &amp; Webhook Retention Window
                </label>
                <select
                  id="retention-select"
                  className="form-select"
                  value={retentionDays}
                  onChange={(e) => onChangeRetentionDays(e.target.value)}
                >
                  <option value="30 days">30 days</option>
                  <option value="90 days">90 days (Recommended)</option>
                  <option value="180 days">180 days</option>
                  <option value="365 days">365 days</option>
                </select>
              </div>
              <div className="demo-impact-hint">
                <strong>If you change it:</strong> Audit diffs and ITSM incident numbers remain preserved for compliance even after raw
                chat transcripts auto-purge at {retentionDays}.
              </div>
            </div>

            <div className="p3-section">
              <div className="p3-section-header">
                <h2 className="p3-section-title">Default PII Masking Policy</h2>
              </div>
              <div className="kv-grid">
                <div className="kv-field">
                  <div className="kv-label">Masked Email Display</div>
                  <div className="kv-value">{maskEmailAddress("priya.rao@colgate.com")} (Reveal logs PII-REVEAL event)</div>
                </div>
                <div className="kv-field">
                  <div className="kv-label">CSV Export Behavior</div>
                  <div className="kv-value">Secret tokens excluded; emails masked by default</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (selectedKey === "cfg-history") {
      return (
        <div className="p3-split-body">
          <div className="p3-toolbar p3-toolbar-wrap">
            <div className="p3-toolbar-left">
              <h1 className="p3-title">Configuration History &amp; Rollback</h1>
              <span className="status-badge neutral">{configVersions.length} SNAPSHOTS</span>
            </div>
          </div>
          <div className="p3-scroll-owner" ref={scrollRef}>
            {configVersions.map((ver) => {
              const isOpen = expandedVersion === ver.version;
              return (
                <div key={ver.version} className="p3-section" style={{ padding: 0, overflow: "hidden" }}>
                  <button
                    type="button"
                    className="disclosure-btn"
                    onClick={() => setExpandedVersion(isOpen ? "" : ver.version)}
                  >
                    <div>
                      <div>{ver.version}</div>
                      <div style={{ fontSize: "11px", fontWeight: 400, color: "var(--text-muted)", marginTop: "2px" }}>
                        {ver.savedAt} · Saved by {ver.actor} — {ver.note}
                      </div>
                    </div>
                    <span className="status-badge neutral">{isOpen ? "Hide Diff" : "View Diff"}</span>
                  </button>
                  {isOpen && (
                    <div style={{ padding: "14px 16px" }}>
                      <div className="data-table-wrap" style={{ marginBottom: "12px" }}>
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>Parameter</th>
                              <th>Before</th>
                              <th>After</th>
                            </tr>
                          </thead>
                          <tbody>
                            {ver.diffs.map((d, i) => (
                              <tr key={i}>
                                <td style={{ fontWeight: 600 }}>{d.field}</td>
                                <td>{d.before}</td>
                                <td>{d.after}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => void copyText(`${ver.version} Snapshot`, JSON.stringify(ver, null, 2))}
                        >
                          <Download size={14} strokeWidth={2} />
                          <span>Copy Snapshot JSON</span>
                        </button>
                        {!ver.version.includes("(current)") && (
                          <button type="button" className="btn btn-sm btn-primary" onClick={() => onRollbackVersion(ver.version)}>
                            <RotateCcw size={14} strokeWidth={2} />
                            <span>Rollback to {ver.version}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (selectedKey === "cfg-telemetry") {
      return (
        <div className="p3-split-body">
          <div className="p3-toolbar p3-toolbar-wrap">
            <div className="p3-toolbar-left">
              <h1 className="p3-title">Runtime Telemetry &amp; Database Health</h1>
              <span className="status-badge success">PROMETHEUS + POSTGRESQL</span>
            </div>
          </div>
          <div className="p3-scroll-owner" ref={scrollRef}>
            <div className="p3-section">
              <div className="p3-section-header">
                <h2 className="p3-section-title">API &amp; Tool Span Execution Speeds</h2>
                <Activity size={15} strokeWidth={2} style={{ color: "var(--intent-primary)" }} />
              </div>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Operation / Tool Span</th>
                      <th>P50 Latency</th>
                      <th>P95 Latency</th>
                      <th>Status (24h)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ fontWeight: 600 }}>POST /webhook/comm100 (Move Workflow)</td>
                      <td>1,820 ms</td>
                      <td>3,410 ms</td>
                      <td>
                        <span className="status-badge success">99.6% OK</span>
                      </td>
                    </tr>
                    <tr>
                      <td style={{ fontWeight: 600 }}>verify_requester_rbac (Samba AD + Overrides)</td>
                      <td>18 ms</td>
                      <td>42 ms</td>
                      <td>
                        <span className="status-badge success">HEALTHY</span>
                      </td>
                    </tr>
                    <tr>
                      <td style={{ fontWeight: 600 }}>move_computer_ldaps (Port 636 TLS Bind)</td>
                      <td>112 ms</td>
                      <td>240 ms</td>
                      <td>
                        <span className="status-badge success">CONNECTED</span>
                      </td>
                    </tr>
                    <tr>
                      <td style={{ fontWeight: 600 }}>create_and_autoclose_itsm_ticket</td>
                      <td>480 ms</td>
                      <td>910 ms</td>
                      <td>
                        <span className="status-badge success">CONNECTED</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p3-section">
              <div className="p3-section-header">
                <h2 className="p3-section-title">PostgreSQL Store Health (Demo Snapshot)</h2>
                <Database size={15} strokeWidth={2} style={{ color: "var(--intent-primary)" }} />
              </div>
              <div className="demo-kpi-strip">
                <div className="demo-kpi-cell">
                  <div className="demo-kpi-label">move_requests</div>
                  <div className="demo-kpi-value">412 rows</div>
                </div>
                <div className="demo-kpi-cell">
                  <div className="demo-kpi-label">trace_spans</div>
                  <div className="demo-kpi-value">2,840 rows</div>
                </div>
                <div className="demo-kpi-cell">
                  <div className="demo-kpi-label">audit_log (write-once)</div>
                  <div className="demo-kpi-value">1,195 rows</div>
                </div>
                <div className="demo-kpi-cell">
                  <div className="demo-kpi-label">admin_settings</div>
                  <div className="demo-kpi-value">18 keys</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Standardized Connector Cards (cfg-ad, cfg-comm100, cfg-itsm, cfg-smtp)
    const conn = connectors.find((c) => c.id === selectedKey) || connectors[0];
    const secretVisible = Boolean(revealedSecretIds[conn.id]);
    const isComm100 = conn.id === "cfg-comm100";

    return (
      <div className="p3-split-body">
        <div className="p3-toolbar p3-toolbar-wrap">
          <div className="p3-toolbar-left">
            <h1 className="p3-title">{conn.title}</h1>
            <span className={`status-badge ${conn.status === "Connected" || conn.status === "Armed" ? "success" : "warning"}`}>
              {conn.status.toUpperCase()}
            </span>
            <span className="status-badge neutral">{conn.environment}</span>
          </div>
          <div className="p3-toolbar-actions">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => void copyText(`${conn.title} JSON`, JSON.stringify({ ...conn, secretValue: "REDACTED" }, null, 2))}
            >
              <Copy size={14} strokeWidth={2} />
              <span>Copy Config JSON</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              disabled={testingConnId === conn.id}
              onClick={() => {
                setTestingConnId(conn.id);
                window.setTimeout(() => {
                  setTestingConnId(null);
                  onUpdateConnector(conn.id, (prev) => ({
                    ...prev,
                    lastSync: `Verified just now (42 ms · ${prev.authMethod})`,
                  }));
                  onRecordSessionEvent("CLICK", `Tested ${conn.title} connection`);
                  onToast(`${conn.title} connection verified (42 ms)`);
                }, 260);
              }}
            >
              <RefreshCw size={14} strokeWidth={2} className={testingConnId === conn.id ? "spinner-icon" : ""} />
              <span>{testingConnId === conn.id ? "Testing..." : "Test Connection"}</span>
            </button>
          </div>
        </div>

        <div className="p3-scroll-owner" ref={scrollRef}>
          <div className="p3-section">
            <div className="p3-section-header">
              <h2 className="p3-section-title">Connector Identity &amp; Status</h2>
              <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Last sync: {conn.lastSync}</span>
            </div>
            <div className="kv-grid">
              <div className="kv-field">
                <div className="kv-label">Platform Role</div>
                <div className="kv-value">{conn.platformRole}</div>
              </div>
              <div className="kv-field">
                <div className="kv-label">Sync Cadence</div>
                <div className="kv-value">{conn.syncInterval}</div>
              </div>
            </div>
          </div>

          <div className="p3-section">
            <div className="p3-section-header">
              <h2 className="p3-section-title">Authentication, Endpoint &amp; Secret</h2>
              <Lock size={14} strokeWidth={2} style={{ color: "var(--text-muted)" }} />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor={`auth-select-${conn.id}`}>
                Authentication Method
              </label>
              <select
                id={`auth-select-${conn.id}`}
                className="form-select"
                value={conn.authMethod}
                onChange={(e) => {
                  const nextAuth = e.target.value;
                  onUpdateConnector(conn.id, (prev) => ({ ...prev, authMethod: nextAuth }));
                  onRecordAudit({
                    id: `AUD-${Math.floor(1100 + Math.random() * 800)}`,
                    project: activeProject === "all" ? "shared" : activeProject,
                    action: `Updated ${conn.title} Auth`,
                    category: "Config",
                    actor: currentUser,
                    timestamp: new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC",
                    target: conn.title,
                    summary: `Changed auth method from "${conn.authMethod}" to "${nextAuth}".`,
                    diffs: [{ field: "Authentication Method", before: conn.authMethod, after: nextAuth }],
                  });
                  onToast(`Auth method updated for ${conn.title}`);
                }}
              >
                {conn.authOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor={`endpoint-${conn.id}`}>
                Endpoint URL
              </label>
              <input
                id={`endpoint-${conn.id}`}
                className="form-input"
                value={conn.endpointUrl}
                onChange={(e) => onUpdateConnector(conn.id, (prev) => ({ ...prev, endpointUrl: e.target.value }))}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor={`secret-${conn.id}`}>
                Signing Secret / Token
              </label>
              <div className="demo-secret-row">
                <input
                  id={`secret-${conn.id}`}
                  className="form-input"
                  type={secretVisible ? "text" : "password"}
                  value={conn.secretValue}
                  onChange={(e) => onUpdateConnector(conn.id, (prev) => ({ ...prev, secretValue: e.target.value }))}
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    const next = !secretVisible;
                    setRevealedSecretIds((prev) => ({ ...prev, [conn.id]: next }));
                    onRecordSessionEvent("PII-REVEAL", `${next ? "Showed" : "Hid"} secret for ${conn.title}`);
                  }}
                >
                  {secretVisible ? <EyeOff size={14} strokeWidth={2} /> : <Eye size={14} strokeWidth={2} />}
                  <span>{secretVisible ? "Hide" : "Show"}</span>
                </button>
              </div>
            </div>

            {conn.impactHint && <div className="demo-impact-hint">{conn.impactHint}</div>}
          </div>

          <div className="p3-section">
            <div className="p3-section-header">
              <h2 className="p3-section-title">Permission Scope Toggles</h2>
              <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Click to toggle least-privilege scopes</span>
            </div>
            <div className="demo-scope-grid">
              {conn.availableScopes.map((sc) => {
                const active = conn.scopes.includes(sc);
                return (
                  <button
                    key={sc}
                    type="button"
                    className={`demo-scope-chip ${active ? "active" : ""}`}
                    onClick={() => {
                      onUpdateConnector(conn.id, (prev) => ({
                        ...prev,
                        scopes: active ? prev.scopes.filter((x) => x !== sc) : [...prev.scopes, sc],
                      }));
                      onToast(`${active ? "Disabled" : "Enabled"} scope "${sc}"`);
                    }}
                  >
                    {sc}
                  </button>
                );
              })}
            </div>
          </div>

          {isComm100 && conn.extraParams && (
            <div className="p3-section">
              <div className="p3-section-header">
                <h2 className="p3-section-title">Comm100 Licensing &amp; Rate-Limit Guardrails</h2>
                <span className="status-badge primary">QUOTA PROTECTION</span>
              </div>
              <div className="kv-grid">
                <div className="kv-field">
                  <div className="kv-label">Max Concurrent Active Chats</div>
                  <div className="kv-value">{String(conn.extraParams.maxConcurrentChats)} concurrent</div>
                </div>
                <div className="kv-field">
                  <div className="kv-label">Monthly Chat Allowance Cap</div>
                  <div className="kv-value">{String(conn.extraParams.monthlyChatAllowance)} chats / month</div>
                </div>
                <div className="kv-field">
                  <div className="kv-label">Quota Alert &amp; Daily AI Credits</div>
                  <div className="kv-value">
                    {String(conn.extraParams.quotaWarningPct)}% chat alert · {String(conn.extraParams.aiCreditDailyCap)} AI credits/day
                  </div>
                </div>
                <div className="kv-field">
                  <div className="kv-label">When Plan Limit Reached</div>
                  <div className="kv-value">{String(conn.extraParams.limitFallback)}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 6. REPORTS & AUDIT HISTORY
  // =========================================================================
  function exportAuditCsv() {
    const cols: TableColumn<AuditDiffEntry>[] = [
      { key: "id", header: "Audit ID", getDisplayValue: (r) => r.id },
      { key: "ts", header: "Timestamp", getDisplayValue: (r) => r.timestamp },
      { key: "actor", header: "Actor", getDisplayValue: (r) => r.actor },
      { key: "cat", header: "Category", getDisplayValue: (r) => r.category },
      { key: "action", header: "Action", getDisplayValue: (r) => r.action },
      { key: "target", header: "Target", getDisplayValue: (r) => r.target },
      { key: "diffs", header: "Diffs", getDisplayValue: (r) => r.diffs.map((d) => `${d.field}: ${d.before} -> ${d.after}`).join("; ") },
    ];
    const csv = buildCsvTableText(auditDiffs, cols);
    triggerCsvDownload(sanitizeFilename("demo-immutable-audit", "csv-ledger"), csv);
    onRecordSessionEvent("EXPORT", `Exported ${auditDiffs.length} immutable audit rows to CSV`);
    onToast(`Exported ${auditDiffs.length} immutable audit rows`);
  }

  return (
    <div className="p3-split-body">
      <div className="p3-toolbar p3-toolbar-wrap">
        <div className="p3-toolbar-left">
          <h1 className="p3-title">
            {selectedKey === "rpt-rbac"
              ? "RBAC & Eligibility Coverage Report"
              : selectedKey === "aud-diffs"
                ? "Immutable Audit Log (Before -> After Diffs)"
                : selectedKey === "aud-sessions"
                  ? "Chronological Admin Session Trail"
                  : "Moves by Region & Auto-Close Report"}
          </h1>
          <span className="status-badge neutral">{selectedKey.startsWith("aud-") ? "READ-ONLY" : "EXPORTABLE CSV"}</span>
        </div>
        <div className="p3-toolbar-actions">
          {selectedKey === "aud-diffs" ? (
            <button type="button" className="btn btn-sm btn-primary" onClick={exportAuditCsv}>
              <Download size={14} strokeWidth={2} />
              <span>Export Audit CSV</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => {
                const cols: TableColumn<(typeof regionalStats)[number]>[] = [
                  { key: "region", header: "Region", getDisplayValue: (r) => r.region },
                  { key: "total", header: "Total Moves", getDisplayValue: (r) => String(r.total), getExportValue: (r) => r.total },
                  { key: "autoClosed", header: "Auto-Closed", getDisplayValue: (r) => String(r.autoClosed), getExportValue: (r) => r.autoClosed },
                  { key: "escalated", header: "Escalated", getDisplayValue: (r) => String(r.escalated), getExportValue: (r) => r.escalated },
                  { key: "blocked", header: "Blocked", getDisplayValue: (r) => String(r.blocked), getExportValue: (r) => r.blocked },
                  { key: "pct", header: "Auto-Close %", getDisplayValue: (r) => `${r.pct}%` },
                ];
                const csv = buildCsvTableText(regionalStats, cols);
                triggerCsvDownload("demo-regional-report.csv", csv);
                onRecordSessionEvent("EXPORT", "Exported Regional Outcomes CSV");
                onToast("Exported Regional Outcomes CSV");
              }}
            >
              <Download size={14} strokeWidth={2} />
              <span>Export Report CSV</span>
            </button>
          )}
        </div>
      </div>

      <div className="p3-scroll-owner" ref={scrollRef}>
        {selectedKey === "rpt-region" && (
          <>
            <div className="p3-section">
              <div className="p3-section-header">
                <h2 className="p3-section-title">Auto-Close Rate by Region</h2>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {regionalStats.map((r) => (
                  <div key={r.region} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{ width: "68px", fontWeight: 600, fontSize: "12px" }}>{r.region}</div>
                    <div className="demo-bar-track">
                      <div className="demo-bar-fill" style={{ width: `${r.pct}%` }} />
                    </div>
                    <div style={{ width: "160px", textAlign: "right", fontSize: "12px" }}>
                      {r.autoClosed} / {r.total} ({r.pct}%)
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="p3-section">
              <div className="p3-section-header">
                <h2 className="p3-section-title">Regional Volume Matrix</h2>
              </div>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Region</th>
                      <th>Total</th>
                      <th>Auto-Closed</th>
                      <th>Escalated</th>
                      <th>Blocked</th>
                      <th>Auto-Close %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {regionalStats.map((r) => (
                      <tr key={r.region}>
                        <td style={{ fontWeight: 600 }}>{r.region}</td>
                        <td>{r.total}</td>
                        <td>{r.autoClosed}</td>
                        <td>{r.escalated}</td>
                        <td>{r.blocked}</td>
                        <td>{r.pct}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {selectedKey === "rpt-rbac" && (
          <div className="p3-section">
            <div className="p3-section-header">
              <h2 className="p3-section-title">Included AD Groups vs. Exclusions ({rbacEntries.length} rules)</h2>
            </div>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Principal</th>
                    <th>Category</th>
                    <th>Role &amp; Scope</th>
                    <th>Members</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rbacEntries.map((r) => (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 600 }}>{r.name}</td>
                      <td>{r.category}</td>
                      <td>
                        {r.role} · {r.scope}
                      </td>
                      <td>{r.memberCount}</td>
                      <td>
                        <span className={`status-badge ${r.status === "Active" ? "success" : "danger"}`}>{r.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {selectedKey === "aud-diffs" && (
          <>
            <div className="state-banner">
              <Shield size={14} strokeWidth={2} style={{ verticalAlign: "text-bottom", marginRight: "6px" }} />
              <strong>Write-Once Immutable Ledger:</strong> Rows below cannot be edited or deleted from the UI. Every change shows{" "}
              <code>Before -&gt; After</code> diffs and actor identity.
            </div>
            <div className="p3-section">
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID &amp; Time</th>
                      <th>Actor</th>
                      <th>Action &amp; Target</th>
                      <th>Before -&gt; After Diffs</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditDiffs.map((a) => (
                      <tr key={a.id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{a.id}</div>
                          <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{a.timestamp}</div>
                        </td>
                        <td>{a.actor}</td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{a.action}</div>
                          <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{a.target}</div>
                        </td>
                        <td>
                          {a.diffs.map((d, idx) => (
                            <div key={idx}>
                              <strong>{d.field}:</strong> {d.before} -&gt; <strong>{d.after}</strong>
                            </div>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {selectedKey === "aud-sessions" && (
          <>
            {sessionTrails.map((day) => (
              <div key={day.id} className="p3-section">
                <div className="p3-section-header">
                  <h2 className="p3-section-title">{day.dayLabel}</h2>
                  <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                    {day.actionsCount} state actions · {day.clicksCount} clicks/views
                  </span>
                </div>
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>Event</th>
                        <th>Actor</th>
                        <th>Detail</th>
                      </tr>
                    </thead>
                    <tbody>
                      {day.events.map((ev, idx) => (
                        <tr key={idx}>
                          <td style={{ whiteSpace: "nowrap" }}>{ev.time}</td>
                          <td>
                            <span
                              className={`status-badge ${
                                ev.kind === "CHANGE" || ev.kind === "PII-REVEAL"
                                  ? "warning"
                                  : ev.kind === "EXPORT"
                                    ? "primary"
                                    : "neutral"
                              }`}
                            >
                              {ev.kind}
                            </span>
                          </td>
                          <td>{ev.actor}</td>
                          <td>{ev.detail}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
