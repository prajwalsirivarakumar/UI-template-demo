export type DemoDest =
  | "home"
  | "tickets"
  | "rbac"
  | "ou-mappings"
  | "system-config"
  | "reports";

export type DemoProjectId = "all" | "ad-move" | "driveflow" | "sap-sso" | "chrome";
export type SpecificProjectId = Exclude<DemoProjectId, "all">;

export interface DemoProjectMeta {
  id: DemoProjectId;
  name: string;
  shortLabel: string;
  badge: string;
  subtitle: string;
  policySectionTitle: string;
  resourceBrowserTitle: string;
  totalMoves30d: number;
  autoClosedPct: number;
  escalatedCountLabel: string;
  blockedPct: number;
  medianSpeed: string;
  precedenceSamples: { label: string; value: string }[];
}

export const DEMO_PROJECTS: DemoProjectMeta[] = [
  {
    id: "all",
    name: "All Automations (Platform Template)",
    shortLabel: "All Projects",
    badge: "ALL 4 PROJECTS",
    subtitle: "Unified Colgate IT Automation Console combining DriveFlow, SAP SSO, Chrome CGBS & AD Move.",
    policySectionTitle: "Policies, Routing & Safety Guardrails",
    resourceBrowserTitle: "Browse Connected Domain Resources",
    totalMoves30d: 1535,
    autoClosedPct: 83,
    escalatedCountLabel: "5 open",
    blockedPct: 6,
    medianSpeed: "2.1 s",
    precedenceSamples: [
      { label: "Sample: Mumbai Server (AD Block)", value: "CN=SRV-MUM-01,OU=Servers,OU=Mumbai,OU=India,DC=colgate,DC=com" },
      { label: "Sample: O: Drive Sync Fix", value: "DRIVEFlow :: O_DRIVE_OFFLINE_SYNC :: US-WORKSTATION" },
      { label: "Sample: SAP SNC Expired Cert", value: "SAP_SSO :: SNC_CERT_EXPIRED :: ONLINE_LAPTOP" },
      { label: "Sample: Chrome Crash Update", value: "CHROME_CGBS :: CRASH_STEP1_SILENT_UPDATE" },
    ],
  },
  {
    id: "ad-move",
    name: "AD Move Automation",
    shortLabel: "AD Move",
    badge: "AD MOVE",
    subtitle: "Terminated computer account moves in Active Directory via Comm100, LDAPS & ITSM.",
    policySectionTitle: "OU Mapping Rules & Protected Guardrails",
    resourceBrowserTitle: "Browse Synced Active Directory Folders",
    totalMoves30d: 412,
    autoClosedPct: 84,
    escalatedCountLabel: "2 open",
    blockedPct: 5,
    medianSpeed: "1.8 s",
    precedenceSamples: [
      { label: "Sample: Mumbai Workstation", value: "CN=WS-MUM-402,OU=Workstations,OU=Mumbai,OU=India,DC=colgate,DC=com" },
      { label: "Sample: Mumbai Server (Protected)", value: "CN=SRV-MUM-01,OU=Servers,OU=Mumbai,OU=India,DC=colgate,DC=com" },
      { label: "Sample: Piscataway Protected", value: "CN=WS-PIS-900,OU=Protected Workstations,OU=Piscataway,OU=US,DC=colgate,DC=com" },
    ],
  },
  {
    id: "driveflow",
    name: "DriveFlow Admin (O: Drive)",
    shortLabel: "DriveFlow (O: Drive)",
    badge: "DRIVEFLOW",
    subtitle: "Google Shared Drive explorer & O: Drive mapping troubleshooting via Comm100 + Nexthink Steps 1-4.",
    policySectionTitle: "DriveFlow Steps & Guardrail Playbooks",
    resourceBrowserTitle: "Browse Shared Drives & Intune Packages",
    totalMoves30d: 318,
    autoClosedPct: 81,
    escalatedCountLabel: "1 open",
    blockedPct: 7,
    medianSpeed: "2.4 s",
    precedenceSamples: [
      { label: "Sample: Restricted Exec Shared Drive", value: "DRIVEFlow :: EXECUTIVE_FINANCE_VAULT :: WRITE_ACCESS" },
      { label: "Sample: O: Drive Cache Rebuild", value: "DRIVEFlow :: O_DRIVE_OFFLINE_SYNC :: US-WORKSTATION" },
      { label: "Sample: Comm100 Quota Fallback", value: "DRIVEFlow :: QUEUE_OVERFLOW_ITSM_FALLBACK" },
    ],
  },
  {
    id: "sap-sso",
    name: "SAP SSO Remediation",
    shortLabel: "SAP SSO",
    badge: "SAP SSO",
    subtitle: "SAP Secure Login & X.509 client certificate remediation via Comm100 + Nexthink Remote Actions.",
    policySectionTitle: "SAP SSO Policies & Certificate Guardrails",
    resourceBrowserTitle: "Browse SAP PKI Policies & Device Scopes",
    totalMoves30d: 265,
    autoClosedPct: 78,
    escalatedCountLabel: "1 open",
    blockedPct: 8,
    medianSpeed: "3.1 s",
    precedenceSamples: [
      { label: "Sample: Prod ERP Admin Cert (Blocked)", value: "SAP_SSO :: PROD_BASIS_PRIVILEGED_CERT :: BLOCK" },
      { label: "Sample: SAP SNC Expired Cert", value: "SAP_SSO :: SNC_CERT_EXPIRED :: ONLINE_LAPTOP" },
      { label: "Sample: Offline Laptop Escalation", value: "SAP_SSO :: ENDPOINT_OFFLINE_ESCALATE" },
    ],
  },
  {
    id: "chrome",
    name: "CGBS Chrome Support",
    shortLabel: "Chrome (CGBS)",
    badge: "CGBS CHROME",
    subtitle: "Automated Chrome crash, Gmail & slow-browser remediation via Comm100, Nexthink & LLM Evals.",
    policySectionTitle: "Chrome Remediation Playbooks & Guardrails",
    resourceBrowserTitle: "Browse Chrome Builds & Remediation Playbooks",
    totalMoves30d: 540,
    autoClosedPct: 87,
    escalatedCountLabel: "1 open",
    blockedPct: 4,
    medianSpeed: "1.9 s",
    precedenceSamples: [
      { label: "Sample: Kiosk Line Terminal (Blocked)", value: "CHROME_CGBS :: PLANT_KIOSK_TERMINAL :: PROTECT" },
      { label: "Sample: Chrome Crash Silent Update", value: "CHROME_CGBS :: CRASH_STEP1_SILENT_UPDATE" },
      { label: "Sample: Slow Browser Extension Check", value: "CHROME_CGBS :: GMAIL_SLOW_EXTENSION_AUDIT" },
    ],
  },
];

export const AUTOMATION_VOLUME_ROLLUP: {
  project: SpecificProjectId;
  label: string;
  total: number;
  autoClosedPct: number;
  medianSpeed: string;
}[] = [
  { project: "chrome", label: "Chrome Support (CGBS)", total: 540, autoClosedPct: 87, medianSpeed: "1.9 s" },
  { project: "ad-move", label: "AD Move Automation", total: 412, autoClosedPct: 84, medianSpeed: "1.8 s" },
  { project: "driveflow", label: "DriveFlow (O: Drive)", total: 318, autoClosedPct: 81, medianSpeed: "2.4 s" },
  { project: "sap-sso", label: "SAP SSO Remediation", total: 265, autoClosedPct: 78, medianSpeed: "3.1 s" },
];

export interface TicketStepCard {
  step: string;
  label: string;
  summary: string;
  status: "SOLVED" | "FAILED" | "ESCALATED" | "BLOCKED" | "SKIPPED";
  durationMs: number;
}

export interface EvalCheckRow {
  name: string;
  passed: boolean;
  score: string;
  details: string;
}

export interface DemoTicket {
  id: string;
  project: SpecificProjectId;
  projectLabel: string;
  hostname: string;
  objectGuid: string;
  issueTitle: string;
  requesterName: string;
  requesterEmail: string;
  region: string;
  sourceOu: string;
  targetOu: string;
  status: "COMPLETED" | "ESCALATED" | "BLOCKED" | "FAILED";
  statusLabel: string;
  evalScore: string;
  durationLabel: string;
  submittedAt: string;
  escalationTicketId?: string;
  assignedQueue: string;
  whatHappened: string;
  whyFailed?: string;
  steps: TicketStepCard[];
  evalChecks: EvalCheckRow[];
  transcript: { sender: "User" | "Bot"; text: string; time: string }[];
  visitorParams: { key: string; value: string }[];
  rawWebhook: Record<string, unknown>;
}

export interface DemoRbacEntry {
  id: string;
  projects: SpecificProjectId[];
  name: string;
  kind: "group" | "override";
  category: "included" | "excluded";
  source: "Active Directory" | "Okta SCIM" | "Manual Override";
  role: "Admin" | "Requester" | "Auditor" | "Excluded";
  scope: "India" | "US" | "EMEA" | "LATAM" | "All Regions";
  status: "Active" | "Disabled";
  memberCount: number;
  permissions: string[];
  tags: string[];
  members: { name: string; email: string; department: string }[];
}

export interface DemoOuRule {
  id: string;
  project: SpecificProjectId;
  name: string;
  kind: "pattern" | "protected";
  priority: number;
  region: string;
  sourcePattern: string;
  targetDestination: string;
  includeSubtree: boolean;
  enabled: boolean;
  coveredOus: number;
}

export interface DemoAdFolder {
  project: SpecificProjectId;
  dn: string;
  region: string;
  site: string;
  pathLabel: string;
  type: "SOURCE" | "BUSINESS OU" | "PROTECTED" | "PLAYBOOK";
}

export interface DemoConnectorConfig {
  id: string;
  projects: SpecificProjectId[];
  group: "safety" | "integrations" | "governance" | "telemetry";
  title: string;
  subtitle: string;
  isDefaultChanged?: boolean;
  isAdvanced?: boolean;
  status: "Connected" | "Armed" | "Warning" | "Disabled";
  environment: "Production" | "Sandbox";
  platformRole: string;
  syncInterval: string;
  lastSync: string;
  authMethod: string;
  authOptions: string[];
  endpointUrl: string;
  secretValue: string;
  scopes: string[];
  availableScopes: string[];
  impactHint?: string;
  extraParams?: Record<string, string | number | boolean>;
}

export interface PendingApprovalItem {
  id: string;
  project: SpecificProjectId | "shared";
  settingKey: string;
  settingTitle: string;
  requestedBy: string;
  requestedAt: string;
  beforeVal: string;
  afterVal: string;
  reason: string;
}

export interface ConfigVersionItem {
  version: string;
  savedAt: string;
  actor: string;
  note: string;
  diffs: { field: string; before: string; after: string }[];
}

export interface AuditDiffEntry {
  id: string;
  project: SpecificProjectId | "shared";
  action: string;
  category: "Config" | "Rule" | "Ticket" | "Access";
  actor: string;
  timestamp: string;
  target: string;
  summary: string;
  diffs: { field: string; before: string; after: string }[];
}

export interface SessionTrailDay {
  id: string;
  dayLabel: string;
  actionsCount: number;
  clicksCount: number;
  events: {
    time: string;
    kind: "SIGN-IN" | "PAGE" | "CLICK" | "PII-REVEAL" | "CHANGE" | "EXPORT";
    detail: string;
    actor: string;
  }[];
}

export function maskEmailAddress(email: string): string {
  const parts = email.split("@");
  if (parts.length !== 2) return email;
  const local = parts[0];
  const prefix = local.slice(0, Math.min(2, local.length));
  return `${prefix}••••••@${parts[1]}`;
}

export const INITIAL_DEMO_TICKETS: DemoTicket[] = [
  // --- AD MOVE ---
  {
    id: "REQ-00148",
    project: "ad-move",
    projectLabel: "AD Move",
    hostname: "WS-IN-2036",
    objectGuid: "9b1a7420-8c34-49d1-b711-002036a1b2c3",
    issueTitle: "WS-IN-2036 · Disabled Workstation Move",
    requesterName: "Priya Rao",
    requesterEmail: "priya.rao@colgate.com",
    region: "India",
    sourceOu: "OU=Workstations,OU=Mumbai,OU=India,DC=colgate,DC=com",
    targetOu: "OU=Business,OU=Mumbai,OU=India,DC=colgate,DC=com",
    status: "COMPLETED",
    statusLabel: "AUTO-CLOSED",
    evalScore: "4/4",
    durationLabel: "1.4 s",
    submittedAt: "2m ago",
    assignedQueue: "Automated AD Move Engine",
    whatHappened:
      "Verified Priya Rao's India Helpdesk scope, confirmed WS-IN-2036 is disabled in AD, relocated it to Mumbai Business OU over LDAPS, logged an immutable audit row, and auto-closed tracking ticket REQ-00148.",
    steps: [
      { step: "1", label: "Comm100 Intake & Identity", summary: "Captured WS-IN-2036 + verified email priya.rao@colgate.com from Comm100", status: "SOLVED", durationMs: 42 },
      { step: "2", label: "RBAC & Region Scope Check", summary: "Matched SG-Helpdesk-India-L2 (India scope allowed)", status: "SOLVED", durationMs: 18 },
      { step: "3", label: "AD State & OU Mapping Guardrail", summary: "Account disabled (UAC=4098); matched priority P10 Mumbai Workstations -> Mumbai Business", status: "SOLVED", durationMs: 124 },
      { step: "4", label: "LDAPS Computer Move", summary: "Moved objectGUID 9b1a7420... to OU=Business,OU=Mumbai,OU=India", status: "SOLVED", durationMs: 912 },
      { step: "5", label: "ITSM Update & Auto-Close", summary: "Saved before/after OU audit row and closed REQ-00148 automatically", status: "SOLVED", durationMs: 310 },
    ],
    evalChecks: [
      { name: "requester_identity_verified", passed: true, score: "1.0", details: "Verified Comm100 email matched SG-Helpdesk-India-L2" },
      { name: "disabled_computer_guardrail", passed: true, score: "1.0", details: "Target computer account confirmed disabled in AD" },
      { name: "server_authoritative_target_ou", passed: true, score: "1.0", details: "Target Business OU resolved server-side (priority P10)" },
      { name: "audit_and_auto_close_recorded", passed: true, score: "1.0", details: "Before/after OU audit row persisted and ticket closed" },
    ],
    transcript: [
      { sender: "User", text: "Hi, please move terminated computer WS-IN-2036 to the Business OU.", time: "10:12:04" },
      { sender: "Bot", text: "Checking your India helpdesk permissions and looking up WS-IN-2036 in Active Directory...", time: "10:12:05" },
      { sender: "Bot", text: "Move completed! WS-IN-2036 has been relocated to India / Mumbai / Business. Tracking ticket REQ-00148 has been updated and closed.", time: "10:12:06" },
    ],
    visitorParams: [
      { key: "visitorInfo.email", value: "priya.rao@colgate.com" },
      { key: "computerAccount", value: "WS-IN-2036" },
      { key: "objectGUID", value: "9b1a7420-8c34-49d1-b711-002036a1b2c3" },
      { key: "regionScope", value: "India" },
    ],
    rawWebhook: {
      project: "ad-move",
      event: "move_computer_account",
      chatId: "chat-in-9941",
      visitorEmail: "priya.rao@colgate.com",
      computerAccount: "WS-IN-2036",
      verdict: "COMPLETED",
      ticketId: "REQ-00148",
    },
  },
  {
    id: "INC-AD-10421",
    project: "ad-move",
    projectLabel: "AD Move",
    hostname: "SVR-IN-009",
    objectGuid: "4d90c118-2a1e-46b0-9a77-000900server",
    issueTitle: "SVR-IN-009 · Protected Server OU Guardrail",
    requesterName: "Arjun Mehta",
    requesterEmail: "arjun.mehta@colgate.com",
    region: "India",
    sourceOu: "OU=Servers,OU=Mumbai,OU=India,DC=colgate,DC=com",
    targetOu: "OU=Business,OU=Mumbai,OU=India,DC=colgate,DC=com",
    status: "ESCALATED",
    statusLabel: "ESCALATED",
    evalScore: "4/4",
    durationLabel: "0.9 s",
    submittedAt: "14m ago",
    escalationTicketId: "INC-AD-10421",
    assignedQueue: "AD Ops (INC-AD-*)",
    whatHappened:
      "Automation intentionally halted because SVR-IN-009 sits inside the Protected Servers OU (rule P1). Raised escalation ticket INC-AD-10421 for Regional AD Operations and sent an SMTP alert.",
    whyFailed:
      "Protected OU Guardrail (P1 — Mumbai Servers): Automated moves are blocked for Servers/Domain Controllers to prevent production outages. Escalated to AD Ops for manual review.",
    steps: [
      { step: "1", label: "Comm100 Intake & Identity", summary: "Captured SVR-IN-009 + verified email arjun.mehta@colgate.com", status: "SOLVED", durationMs: 38 },
      { step: "2", label: "RBAC & Region Scope Check", summary: "Matched SG-Helpdesk-India-L2 (India scope allowed)", status: "SOLVED", durationMs: 19 },
      { step: "3", label: "Protected OU Guardrail Match", summary: "Matched P1 Blocked Guardrail: India / Mumbai / Servers", status: "BLOCKED", durationMs: 85 },
      { step: "4", label: "LDAPS Computer Move", summary: "Skipped automatically to protect server OU", status: "SKIPPED", durationMs: 0 },
      { step: "5", label: "Escalation & SMTP Alert", summary: "Created INC-AD-10421 in ServiceNow + emailed Regional AD Ops", status: "ESCALATED", durationMs: 740 },
    ],
    evalChecks: [
      { name: "requester_identity_verified", passed: true, score: "1.0", details: "Verified arjun.mehta@colgate.com in SG-Helpdesk-India-L2" },
      { name: "protected_ou_blocked", passed: true, score: "1.0", details: "Guardrail P1 blocked move before touching LDAPS" },
      { name: "escalation_ticket_created", passed: true, score: "1.0", details: "Raised INC-AD-10421 to AD Ops queue" },
      { name: "smtp_alert_dispatched", passed: true, score: "1.0", details: "Alert sent to Regional AD Ops distribution list" },
    ],
    transcript: [
      { sender: "User", text: "Move SVR-IN-009 to Business OU please.", time: "09:58:10" },
      { sender: "Bot", text: "SVR-IN-009 resides in a protected server folder and cannot be moved automatically. I have raised escalation ticket INC-AD-10421 for Active Directory Operations.", time: "09:58:11" },
    ],
    visitorParams: [
      { key: "visitorInfo.email", value: "arjun.mehta@colgate.com" },
      { key: "computerAccount", value: "SVR-IN-009" },
      { key: "matchedRule", value: "P1 · Mumbai Servers (Block & Escalate)" },
    ],
    rawWebhook: {
      project: "ad-move",
      event: "move_computer_account",
      chatId: "chat-in-9910",
      visitorEmail: "arjun.mehta@colgate.com",
      computerAccount: "SVR-IN-009",
      verdict: "AD_PERMISSION_DENIED",
      escalationTicketId: "INC-AD-10421",
    },
  },
  {
    id: "BLK-00419",
    project: "ad-move",
    projectLabel: "AD Move",
    hostname: "WS-US-8801",
    objectGuid: "1100fa89-9988-44d1-a122-008801us0001",
    issueTitle: "WS-US-8801 · Cross-Region Scope Blocked",
    requesterName: "Priya Rao",
    requesterEmail: "priya.rao@colgate.com",
    region: "US",
    sourceOu: "Hidden (Not Exposed)",
    targetOu: "Hidden (Not Exposed)",
    status: "BLOCKED",
    statusLabel: "BLOCKED",
    evalScore: "4/4",
    durationLabel: "0.2 s",
    submittedAt: "38m ago",
    assignedQueue: "None (No Ticket Raised)",
    whatHappened:
      "India analyst attempted to access a US workstation. The backend denied the request immediately without exposing any US OU paths and without raising an ITSM ticket.",
    whyFailed:
      "Cross-Region Isolation Guardrail: Requester scope is India, while WS-US-8801 belongs to North America (US). Zero internal OU paths exposed.",
    steps: [
      { step: "1", label: "Comm100 Intake & Identity", summary: "Captured WS-US-8801 + priya.rao@colgate.com", status: "SOLVED", durationMs: 31 },
      { step: "2", label: "RBAC & Region Scope Check", summary: "Denied: India requester cannot query or move US assets", status: "BLOCKED", durationMs: 145 },
      { step: "3", label: "AD State & OU Lookup", summary: "Skipped — no OU paths exposed in chat", status: "SKIPPED", durationMs: 0 },
    ],
    evalChecks: [
      { name: "region_isolation_enforced", passed: true, score: "1.0", details: "Blocked cross-region US query by India analyst" },
      { name: "zero_ou_leakage", passed: true, score: "1.0", details: "Response omitted all AD Distinguished Names" },
      { name: "no_ticket_raised", passed: true, score: "1.0", details: "Confirmed zero noise tickets generated on policy denial" },
      { name: "audit_recorded", passed: true, score: "1.0", details: "Policy denial recorded in security telemetry" },
    ],
    transcript: [
      { sender: "User", text: "Can you move WS-US-8801?", time: "09:34:01" },
      { sender: "Bot", text: "Access denied: WS-US-8801 is outside your authorized India region scope. No ticket was raised.", time: "09:34:01" },
    ],
    visitorParams: [
      { key: "visitorInfo.email", value: "priya.rao@colgate.com" },
      { key: "computerAccount", value: "WS-US-8801" },
      { key: "requesterScope", value: "India" },
    ],
    rawWebhook: {
      project: "ad-move",
      event: "move_computer_account",
      chatId: "chat-in-9880",
      visitorEmail: "priya.rao@colgate.com",
      computerAccount: "WS-US-8801",
      verdict: "REGIONAL_SCOPE_MISMATCH",
    },
  },
  {
    id: "INC-AD-10435",
    project: "ad-move",
    projectLabel: "AD Move",
    hostname: "WS-UK-3310",
    objectGuid: "77a11220-1234-4a5b-8c9d-003310uk0001",
    issueTitle: "WS-UK-3310 · Deletion Lock / ACL Error",
    requesterName: "Elena Rostova",
    requesterEmail: "elena.rostova@colgate.com",
    region: "EMEA",
    sourceOu: "OU=Workstations,OU=Guildford,OU=EMEA,DC=colgate,DC=com",
    targetOu: "OU=Business,OU=Guildford,OU=EMEA,DC=colgate,DC=com",
    status: "FAILED",
    statusLabel: "AD ERROR",
    evalScore: "3/4",
    durationLabel: "1.9 s",
    submittedAt: "1h ago",
    escalationTicketId: "INC-AD-10435",
    assignedQueue: "AD Ops (INC-AD-*)",
    whatHappened:
      "Validation passed, but Active Directory returned an Accidental-Deletion Protection ACL error during LDAPS move. Escalation ticket INC-AD-10435 was created for Regional AD Ops.",
    whyFailed:
      "LDAPS Move Rejected (Error 50 / Insufficient Access): Computer object WS-UK-3310 has Protect-Object-From-Accidental-Deletion enabled in AD.",
    steps: [
      { step: "1", label: "Comm100 Intake & Identity", summary: "Captured WS-UK-3310 + elena.rostova@colgate.com", status: "SOLVED", durationMs: 39 },
      { step: "2", label: "RBAC & Region Scope Check", summary: "Matched SG-Helpdesk-EMEA-L2 (EMEA scope)", status: "SOLVED", durationMs: 21 },
      { step: "3", label: "AD State & OU Rule Check", summary: "Disabled workstation; matched P50 Guildford Workstations -> Guildford Business", status: "SOLVED", durationMs: 112 },
      { step: "4", label: "LDAPS Computer Move", summary: "AD rejected move due to Accidental Deletion lock", status: "FAILED", durationMs: 1180 },
      { step: "5", label: "Escalation & SMTP Alert", summary: "Raised INC-AD-10435 + attached AD error details", status: "ESCALATED", durationMs: 540 },
    ],
    evalChecks: [
      { name: "requester_identity_verified", passed: true, score: "1.0", details: "Verified elena.rostova@colgate.com" },
      { name: "ou_rule_matched", passed: true, score: "1.0", details: "Matched Guildford Workstations -> Guildford Business" },
      { name: "ldaps_move_completed", passed: false, score: "0.0", details: "AD returned Accidental Deletion protection error" },
      { name: "escalation_fallback_executed", passed: true, score: "1.0", details: "Ticket INC-AD-10435 created cleanly" },
    ],
    transcript: [
      { sender: "User", text: "Move terminated laptop WS-UK-3310.", time: "09:05:14" },
      { sender: "Bot", text: "Active Directory blocked moving WS-UK-3310 due to an accidental deletion lock. Escalation ticket INC-AD-10435 has been assigned to EMEA AD Ops.", time: "09:05:16" },
    ],
    visitorParams: [
      { key: "visitorInfo.email", value: "elena.rostova@colgate.com" },
      { key: "computerAccount", value: "WS-UK-3310" },
      { key: "adError", value: "INSUFFICIENT_ACCESS_RIGHTS (Deletion Lock)" },
    ],
    rawWebhook: {
      project: "ad-move",
      event: "move_computer_account",
      chatId: "chat-emea-441",
      visitorEmail: "elena.rostova@colgate.com",
      computerAccount: "WS-UK-3310",
      verdict: "AD_PERMISSION_DENIED",
      escalationTicketId: "INC-AD-10435",
    },
  },

  // --- DRIVEFLOW (O: DRIVE) ---
  {
    id: "DRV-20411",
    project: "driveflow",
    projectLabel: "DriveFlow (O: Drive)",
    hostname: "WS-US-DRV04",
    objectGuid: "drv-oauth-token-00411",
    issueTitle: "WS-US-DRV04 · O: Drive Permission & Sync Fixed",
    requesterName: "Alex Kim",
    requesterEmail: "alex.kim@colgate.com",
    region: "US",
    sourceOu: "Google Drive FS :: O: Offline / Token Stale",
    targetOu: "Shared Drive Mounted :: Finance-NA (Verified)",
    status: "COMPLETED",
    statusLabel: "AUTO-CLOSED",
    evalScore: "5/5",
    durationLabel: "2.3 s",
    submittedAt: "6m ago",
    assignedQueue: "DriveFlow Steps 1-4 Engine",
    whatHappened:
      "Verified Alex Kim's Shared Drive entitlement, confirmed WS-US-DRV04 online in Nexthink, flushed corrupted Google DriveFS cache in Step 3, remounted O: Drive, and auto-closed DRV-20411.",
    steps: [
      { step: "1", label: "Step 1 · Comm100 & Identity Sync", summary: "Verified alex.kim@colgate.com + Shared Drive Finance-NA membership", status: "SOLVED", durationMs: 95 },
      { step: "2", label: "Step 2 · Nexthink Heartbeat Check", summary: "Confirmed WS-US-DRV04 online with Google DriveFS v98.0 installed", status: "SOLVED", durationMs: 310 },
      { step: "3", label: "Step 3 · Cache Reset & Re-Auth", summary: "Cleared local DriveFS token cache & restarted mirror service", status: "SOLVED", durationMs: 1420 },
      { step: "4", label: "Step 4 · Confirm O: Mount & Close", summary: "Drive O: mounted healthy (< 120 ms sync); closed DRV-20411", status: "SOLVED", durationMs: 480 },
    ],
    evalChecks: [
      { name: "shared_drive_acl_verified", passed: true, score: "1.0", details: "Confirmed Organizer/Content Manager role in Google Shared Drive API" },
      { name: "nexthink_device_online", passed: true, score: "1.0", details: "Workstation online before dispatching remote action" },
      { name: "o_drive_mount_verified", passed: true, score: "1.0", details: "Post-fix verification confirmed O: drive accessible" },
      { name: "comm100_quota_safe", passed: true, score: "1.0", details: "Concurrent chat count 3/10 within paid plan" },
      { name: "audit_recorded", passed: true, score: "1.0", details: "Steps 1-4 execution trail stored immutably" },
    ],
    transcript: [
      { sender: "User", text: "My O: drive Finance-NA folder disappeared after laptop reboot.", time: "10:04:12" },
      { sender: "Bot", text: "Checking Shared Drive permissions and your laptop WS-US-DRV04 status via Nexthink...", time: "10:04:14" },
      { sender: "Bot", text: "Done! Refreshed DriveFS cache and remounted O: drive. Ticket DRV-20411 closed automatically.", time: "10:04:16" },
    ],
    visitorParams: [
      { key: "visitorInfo.email", value: "alex.kim@colgate.com" },
      { key: "driveLetter", value: "O:\\Finance-NA" },
      { key: "deviceId", value: "WS-US-DRV04" },
    ],
    rawWebhook: {
      project: "driveflow",
      event: "drive_troubleshooting_steps_1_4",
      chatId: "chat-drv-20411",
      visitorEmail: "alex.kim@colgate.com",
      device: "WS-US-DRV04",
      verdict: "SOLVED",
    },
  },
  {
    id: "DRV-20408",
    project: "driveflow",
    projectLabel: "DriveFlow (O: Drive)",
    hostname: "LT-IN-0912",
    objectGuid: "drv-offline-0912",
    issueTitle: "LT-IN-0912 · O: Drive Sync Failed (Endpoint Offline)",
    requesterName: "Rohan Das",
    requesterEmail: "rohan.das@colgate.com",
    region: "India",
    sourceOu: "Google Drive FS :: O: Mapping Missing",
    targetOu: "Escalated :: Workplace Endpoint Queue",
    status: "FAILED",
    statusLabel: "FAILED",
    evalScore: "4/5",
    durationLabel: "1.6 s",
    submittedAt: "29m ago",
    escalationTicketId: "INC-DRV-8812",
    assignedQueue: "Workplace L2 (DriveFlow)",
    whatHappened:
      "Checked Google Shared Drive entitlement (valid), then queried Nexthink for LT-IN-0912. Device was offline / off-VPN, so Step 3 remote repair aborted and raised INC-DRV-8812.",
    whyFailed:
      "Nexthink Device Offline (Step 2): Target laptop LT-IN-0912 has not checked in for 26 hours. Cannot push DriveFS Intune repair while unreachable.",
    steps: [
      { step: "1", label: "Step 1 · Shared Drive API Entitlement", summary: "User has valid access to Shared Drive India-SupplyChain", status: "SOLVED", durationMs: 110 },
      { step: "2", label: "Step 2 · Nexthink Online Check", summary: "Device LT-IN-0912 offline / off-network (> 24h)", status: "FAILED", durationMs: 890 },
      { step: "3", label: "Step 3 · DriveFS Remote Action", summary: "Skipped automatically due to offline target", status: "SKIPPED", durationMs: 0 },
      { step: "4", label: "Step 4 · ITSM Fallback Ticket", summary: "Raised INC-DRV-8812 with Intune Policy ID attached", status: "ESCALATED", durationMs: 610 },
    ],
    evalChecks: [
      { name: "shared_drive_acl_verified", passed: true, score: "1.0", details: "Google Drive permissions valid" },
      { name: "nexthink_device_online", passed: false, score: "0.0", details: "Device offline — stopped before dispatching remote script" },
      { name: "safe_escalation", passed: true, score: "1.0", details: "Opened INC-DRV-8812 cleanly" },
      { name: "no_false_closure", passed: true, score: "1.0", details: "Ticket left open for L2 callback" },
      { name: "context_copied", passed: true, score: "1.0", details: "Full JSON trace attached to ticket" },
    ],
    transcript: [
      { sender: "User", text: "O drive not showing on my laptop LT-IN-0912.", time: "09:42:01" },
      { sender: "Bot", text: "Your laptop LT-IN-0912 currently appears offline in Nexthink. Please connect to VPN/internet or track incident INC-DRV-8812.", time: "09:42:03" },
    ],
    visitorParams: [
      { key: "visitorInfo.email", value: "rohan.das@colgate.com" },
      { key: "deviceId", value: "LT-IN-0912" },
      { key: "nexthinkStatus", value: "OFFLINE (26h)" },
    ],
    rawWebhook: {
      project: "driveflow",
      event: "drive_troubleshooting_steps_1_4",
      chatId: "chat-drv-20408",
      verdict: "DEVICE_OFFLINE_ESCALATED",
      ticket: "INC-DRV-8812",
    },
  },

  // --- SAP SSO ---
  {
    id: "SAP-88310",
    project: "sap-sso",
    projectLabel: "SAP SSO",
    hostname: "LT-EMEA-442",
    objectGuid: "sap-snc-442-emea",
    issueTitle: "LT-EMEA-442 · SAP SNC Certificate Renewed",
    requesterName: "Marta Klein",
    requesterEmail: "marta.klein@colgate.com",
    region: "EMEA",
    sourceOu: "SAP Secure Login :: SNC X.509 Cert Expired",
    targetOu: "SAP SSO Verified :: Ticket Auto-Closed",
    status: "COMPLETED",
    statusLabel: "AUTO-CLOSED",
    evalScore: "5/5",
    durationLabel: "3.1 s",
    submittedAt: "9m ago",
    assignedQueue: "SAP SSO Nexthink Workflow",
    whatHappened:
      "Located LT-EMEA-442 online in Nexthink, ran SAP Secure Login diagnostics, discovered an expired X.509 SNC certificate, enrolled a fresh PKI token, verified SAP GUI login, and closed SAP-88310.",
    steps: [
      { step: "1", label: "Comm100 & Identity Lookup", summary: "Verified marta.klein@colgate.com + SAP ID MKLEIN", status: "SOLVED", durationMs: 140 },
      { step: "2", label: "Nexthink Online & Device Check", summary: "Confirmed LT-EMEA-442 online on corporate VPN", status: "SOLVED", durationMs: 420 },
      { step: "3", label: "Nexthink Secure Login Diagnostic", summary: "Detected expired X.509 cert in SAP Secure Login store", status: "SOLVED", durationMs: 1120 },
      { step: "4", label: "Cert Re-Enroll & SAP Verify", summary: "Issued fresh PKI cert & verified SAP SSO login return code 0", status: "SOLVED", durationMs: 1410 },
    ],
    evalChecks: [
      { name: "device_online_confirmed", passed: true, score: "1.0", details: "Nexthink confirmed online status" },
      { name: "diagnostic_ran_cleanly", passed: true, score: "1.0", details: "Secure Login client logs inspected" },
      { name: "cert_renewed", passed: true, score: "1.0", details: "New valid X.509 certificate installed" },
      { name: "sap_login_verified", passed: true, score: "1.0", details: "SAP GUI SNC test succeeded" },
      { name: "ai_credit_budget_ok", passed: true, score: "1.0", details: "Used 420 AI credits within daily allocation" },
    ],
    transcript: [
      { sender: "User", text: "SAP GUI says SNC name invalid / SSO failed on my laptop.", time: "10:01:20" },
      { sender: "Bot", text: "Running SAP Secure Login diagnostics on LT-EMEA-442 via Nexthink...", time: "10:01:22" },
      { sender: "Bot", text: "Found an expired certificate and renewed it automatically. Please retry SAP GUI — ticket SAP-88310 is resolved.", time: "10:01:24" },
    ],
    visitorParams: [
      { key: "visitorInfo.email", value: "marta.klein@colgate.com" },
      { key: "sapUser", value: "MKLEIN" },
      { key: "deviceId", value: "LT-EMEA-442" },
    ],
    rawWebhook: {
      project: "sap-sso",
      event: "sap_sso_remediation",
      device: "LT-EMEA-442",
      sncCertStatus: "RENEWED",
      verdict: "AUTO_CLOSED",
    },
  },
  {
    id: "SAP-88294",
    project: "sap-sso",
    projectLabel: "SAP SSO",
    hostname: "LT-BR-118",
    objectGuid: "sap-snc-118-latam",
    issueTitle: "LT-BR-118 · SAP SSO Diagnostic Escalated",
    requesterName: "Carlos Silva",
    requesterEmail: "carlos.silva@colgate.com",
    region: "LATAM",
    sourceOu: "SAP Basis :: Privileged Role SNC Conflict",
    targetOu: "Escalated :: SAP Basis L2 Queue",
    status: "ESCALATED",
    statusLabel: "ESCALATED",
    evalScore: "4/5",
    durationLabel: "2.7 s",
    submittedAt: "44m ago",
    escalationTicketId: "INC-SAP-4490",
    assignedQueue: "SAP Basis Security Queue",
    whatHappened:
      "SAP SSO diagnostic detected a privileged Basis role mismatch on SU01 alongside certificate conflict. Blocked automated overwrite per guardrail P1 and escalated to INC-SAP-4490.",
    whyFailed:
      "SAP Privileged Basis Guardrail: Automated SNC overwrites are prohibited on Basis/Prod-ERP accounts without dual Basis sign-off.",
    steps: [
      { step: "1", label: "Comm100 & Identity Lookup", summary: "Verified carlos.silva@colgate.com (LATAM)", status: "SOLVED", durationMs: 120 },
      { step: "2", label: "Nexthink Secure Login Diagnostic", summary: "Detected Basis privileged profile conflict", status: "BLOCKED", durationMs: 980 },
      { step: "3", label: "Escalation to SAP Basis L2", summary: "Created INC-SAP-4490 with diagnostic log", status: "ESCALATED", durationMs: 1600 },
    ],
    evalChecks: [
      { name: "device_online_confirmed", passed: true, score: "1.0", details: "Laptop LT-BR-118 online" },
      { name: "privileged_account_protected", passed: true, score: "1.0", details: "Refused automated overwrite on Basis account" },
      { name: "itsm_ticket_opened", passed: true, score: "1.0", details: "Raised INC-SAP-4490" },
      { name: "transcript_redacted", passed: true, score: "1.0", details: "No raw token hashes logged" },
      { name: "end_to_end_fix", passed: false, score: "0.0", details: "Requires manual Basis approval" },
    ],
    transcript: [
      { sender: "User", text: "SAP SSO fails when logging into Prod Basis client.", time: "09:20:10" },
      { sender: "Bot", text: "Because this involves a privileged SAP Basis role, I cannot overwrite the SNC binding automatically. Raised INC-SAP-4490.", time: "09:20:13" },
    ],
    visitorParams: [
      { key: "visitorInfo.email", value: "carlos.silva@colgate.com" },
      { key: "deviceId", value: "LT-BR-118" },
      { key: "sapSystem", value: "ERP-PROD" },
    ],
    rawWebhook: {
      project: "sap-sso",
      event: "sap_sso_remediation",
      device: "LT-BR-118",
      verdict: "PRIVILEGED_ESCALATED",
      ticket: "INC-SAP-4490",
    },
  },

  // --- CGBS CHROME ---
  {
    id: "CHR-55102",
    project: "chrome",
    projectLabel: "Chrome (CGBS)",
    hostname: "WS-IN-CHM88",
    objectGuid: "chr-131-in-88",
    issueTitle: "WS-IN-CHM88 · Chrome Crash -> Step 1 Silent Update",
    requesterName: "Neha Kapoor",
    requesterEmail: "neha.kapoor@colgate.com",
    region: "India",
    sourceOu: "Chrome v129.0 :: Renderer Crash on Startup",
    targetOu: "Chrome v131.0 (Step 1 Silent Update) :: Verified",
    status: "COMPLETED",
    statusLabel: "AUTO-CLOSED",
    evalScore: "6/6",
    durationLabel: "1.9 s",
    submittedAt: "4m ago",
    assignedQueue: "CGBS Chrome Remediation Engine",
    whatHappened:
      "Identified outdated Chrome v129 crashing on startup. Dispatched Step 1 Silent Chrome Update via Intune + Nexthink, cleared stale GPU shader cache, passed all 6 LLM quality evals, and auto-closed CHR-55102.",
    steps: [
      { step: "1", label: "Comm100 & Symptom Triage", summary: "Classified issue as Chrome Crash (CGBS Playbook #1)", status: "SOLVED", durationMs: 88 },
      { step: "2", label: "Nexthink Binary & Version Check", summary: "Detected Chrome v129.0.6668 with 4 crash events in 24h", status: "SOLVED", durationMs: 340 },
      { step: "3", label: "Step 1 · Silent Update Chrome", summary: "Pushed silent update to Chrome v131.0 + cleared shader cache", status: "SOLVED", durationMs: 1120 },
      { step: "4", label: "LLM 6-Point Eval & Auto-Close", summary: "Scored 6/6 on helpfulness & safety; closed CHR-55102", status: "SOLVED", durationMs: 360 },
    ],
    evalChecks: [
      { name: "playbook_selected_accurately", passed: true, score: "1.0", details: "Selected Chrome Crash Step 1 Silent Update" },
      { name: "nexthink_telemetry_cited", passed: true, score: "1.0", details: "Verified Chrome version & binary crash count" },
      { name: "silent_update_succeeded", passed: true, score: "1.0", details: "Confirmed Chrome updated cleanly without data loss" },
      { name: "response_concise_and_clear", passed: true, score: "1.0", details: "LLM Grader passed clarity rubric" },
      { name: "no_policy_violation", passed: true, score: "1.0", details: "Bookmarks and saved passwords preserved" },
      { name: "ticket_auto_closed", passed: true, score: "1.0", details: "CHR-55102 closed automatically" },
    ],
    transcript: [
      { sender: "User", text: "My Chrome keeps crashing every time I open Gmail.", time: "10:14:02" },
      { sender: "Bot", text: "Detected outdated Chrome v129 on WS-IN-CHM88. Applying Step 1 Silent Update and clearing cache now...", time: "10:14:04" },
      { sender: "Bot", text: "Chrome is updated to v131.0 and verified healthy. Ticket CHR-55102 is closed!", time: "10:14:05" },
    ],
    visitorParams: [
      { key: "visitorInfo.email", value: "neha.kapoor@colgate.com" },
      { key: "playbook", value: "Chrome Crash -> Step 1 Silent Update" },
      { key: "chromeBefore", value: "129.0.6668" },
      { key: "chromeAfter", value: "131.0.6778" },
    ],
    rawWebhook: {
      project: "chrome",
      event: "chrome_crash_remediation",
      device: "WS-IN-CHM88",
      evalScore: "6/6",
      verdict: "AUTO_CLOSED",
    },
  },
  {
    id: "CHR-55091",
    project: "chrome",
    projectLabel: "Chrome (CGBS)",
    hostname: "LT-US-CHM19",
    objectGuid: "chr-slow-19-us",
    issueTitle: "LT-US-CHM19 · Slow Browser / Gmail Extension Conflict",
    requesterName: "Sam Patel",
    requesterEmail: "sam.patel@colgate.com",
    region: "US",
    sourceOu: "Chrome :: High Memory (> 85%) + Legacy Extension",
    targetOu: "Escalated :: CGBS Endpoint Support",
    status: "ESCALATED",
    statusLabel: "EVAL WARN",
    evalScore: "5/6",
    durationLabel: "2.2 s",
    submittedAt: "52m ago",
    escalationTicketId: "INC-CHR-2204",
    assignedQueue: "CGBS Browser L2",
    whatHappened:
      "Nexthink flagged 89% browser RAM caused by a mandatory legacy ERP extension. Guardrail blocked disabling enterprise-pinned extensions automatically, raising INC-CHR-2204 with Smart Copy context.",
    whyFailed:
      "Pinned Enterprise Extension Guardrail: Extension ID 'cgbs-legacy-helper' is policy-locked in Intune. Escalated to CGBS L2 for profile review.",
    steps: [
      { step: "1", label: "Comm100 & Symptom Triage", summary: "Classified as Slow Browser / Gmail Latency", status: "SOLVED", durationMs: 90 },
      { step: "2", label: "Nexthink Memory & Extension Telemetry", summary: "Detected 89% browser RAM on enterprise extension", status: "SOLVED", durationMs: 410 },
      { step: "3", label: "Extension Removal Guardrail", summary: "Blocked removal of policy-pinned Intune extension", status: "BLOCKED", durationMs: 280 },
      { step: "4", label: "Escalation & Eval Check", summary: "Raised INC-CHR-2204 (5/6 eval warn on latency threshold)", status: "ESCALATED", durationMs: 1410 },
    ],
    evalChecks: [
      { name: "playbook_selected_accurately", passed: true, score: "1.0", details: "Selected Slow Browser Extension Audit" },
      { name: "nexthink_telemetry_cited", passed: true, score: "1.0", details: "Cited exact RAM % and extension ID" },
      { name: "pinned_extension_protected", passed: true, score: "1.0", details: "Did not remove mandatory corporate extension" },
      { name: "latency_budget_met", passed: false, score: "0.0", details: "Step execution took 2.2s (> 2.0s soft target)" },
      { name: "escalation_clean", passed: true, score: "1.0", details: "Created INC-CHR-2204 with Smart Copy notes" },
      { name: "audit_recorded", passed: true, score: "1.0", details: "Trace stored for review" },
    ],
    transcript: [
      { sender: "User", text: "Gmail takes 20 seconds to load in Chrome.", time: "09:15:11" },
      { sender: "Bot", text: "Detected high memory from a corporate-pinned extension. I have opened INC-CHR-2204 for CGBS Browser L2.", time: "09:15:13" },
    ],
    visitorParams: [
      { key: "visitorInfo.email", value: "sam.patel@colgate.com" },
      { key: "playbook", value: "Slow Browser / Gmail" },
      { key: "memoryUsagePct", value: "89%" },
    ],
    rawWebhook: {
      project: "chrome",
      event: "chrome_slow_browser",
      device: "LT-US-CHM19",
      evalScore: "5/6",
      verdict: "ESCALATED_EVAL_WARN",
    },
  },
];

export const INITIAL_DEMO_RBAC: DemoRbacEntry[] = [
  {
    id: "RBAC-01",
    projects: ["ad-move", "driveflow", "sap-sso", "chrome"],
    name: "SG-IT-Global-Automation-Admins",
    kind: "group",
    category: "included",
    source: "Active Directory",
    role: "Admin",
    scope: "All Regions",
    status: "Active",
    memberCount: 18,
    permissions: ["All Automations", "Approve Config Changes", "View Immutable Audit"],
    tags: ["Platform Admin", "Dual-Admin Approver"],
    members: [
      { name: "IT Ops Primary Admin", email: "admin@colgate.com", department: "Global Infrastructure" },
      { name: "Second Approver Admin", email: "admin2@colgate.com", department: "Security Operations" },
    ],
  },
  {
    id: "RBAC-02",
    projects: ["ad-move"],
    name: "SG-Helpdesk-India-L2",
    kind: "group",
    category: "included",
    source: "Active Directory",
    role: "Requester",
    scope: "India",
    status: "Active",
    memberCount: 184,
    permissions: ["Allow AD Move (India)", "View Own India Tickets"],
    tags: ["India", "AD Move"],
    members: [
      { name: "Priya Rao", email: "priya.rao@colgate.com", department: "India L2 Workplace" },
      { name: "Arjun Mehta", email: "arjun.mehta@colgate.com", department: "India L2 Workplace" },
    ],
  },
  {
    id: "RBAC-03",
    projects: ["driveflow"],
    name: "SG-Workplace-O-Drive-L2",
    kind: "group",
    category: "included",
    source: "Okta SCIM",
    role: "Requester",
    scope: "US",
    status: "Active",
    memberCount: 132,
    permissions: ["Run DriveFlow Steps 1-4", "Trigger Nexthink Cache Reset"],
    tags: ["DriveFlow", "Google Shared Drive"],
    members: [
      { name: "Alex Kim", email: "alex.kim@colgate.com", department: "NA Workplace Collaboration" },
      { name: "Rohan Das", email: "rohan.das@colgate.com", department: "India Collaboration" },
    ],
  },
  {
    id: "RBAC-04",
    projects: ["sap-sso"],
    name: "SG-SAP-Basis-SSO-Support",
    kind: "group",
    category: "included",
    source: "Active Directory",
    role: "Requester",
    scope: "EMEA",
    status: "Active",
    memberCount: 64,
    permissions: ["Run SAP SNC Diagnostics", "Renew Non-Privileged X.509 Cert"],
    tags: ["SAP SSO", "PKI Remediation"],
    members: [{ name: "Marta Klein", email: "marta.klein@colgate.com", department: "EMEA SAP Support" }],
  },
  {
    id: "RBAC-05",
    projects: ["chrome"],
    name: "SG-CGBS-Browser-Support",
    kind: "group",
    category: "included",
    source: "Okta SCIM",
    role: "Requester",
    scope: "All Regions",
    status: "Active",
    memberCount: 240,
    permissions: ["Push Step 1 Chrome Update", "Audit Extensions", "Run LLM Evals"],
    tags: ["CGBS Chrome", "Intune Push"],
    members: [
      { name: "Neha Kapoor", email: "neha.kapoor@colgate.com", department: "CGBS End User Support" },
      { name: "Sam Patel", email: "sam.patel@colgate.com", department: "US Digital Workplace" },
    ],
  },
  {
    id: "RBAC-06",
    projects: ["ad-move", "driveflow", "sap-sso", "chrome"],
    name: "External Contractors / Interns",
    kind: "override",
    category: "excluded",
    source: "Manual Override",
    role: "Excluded",
    scope: "All Regions",
    status: "Active",
    memberCount: 2,
    permissions: [],
    tags: ["intern.temp@colgate.com", "contractor.vendor@colgate.com", "breakglass.admin@colgate.com"],
    members: [{ name: "Temp Intern", email: "intern.temp@colgate.com", department: "Contractor" }],
  },
];

export const INITIAL_DEMO_OU_RULES: DemoOuRule[] = [
  // AD Move
  {
    id: "RULE-P1",
    project: "ad-move",
    name: "AD Move · Mumbai Servers (Block & Escalate)",
    kind: "protected",
    priority: 1,
    region: "India",
    sourcePattern: "OU=Servers,OU=Mumbai,OU=India,DC=colgate,DC=com",
    targetDestination: "Escalate to All Tickets (INC-AD-*)",
    includeSubtree: true,
    enabled: true,
    coveredOus: 1,
  },
  {
    id: "RULE-P2",
    project: "ad-move",
    name: "AD Move · Piscataway Protected Workstations (Block)",
    kind: "protected",
    priority: 2,
    region: "US",
    sourcePattern: "OU=Protected Workstations,OU=Piscataway,OU=US,DC=colgate,DC=com",
    targetDestination: "Escalate to All Tickets (INC-AD-*)",
    includeSubtree: true,
    enabled: true,
    coveredOus: 1,
  },
  {
    id: "RULE-10",
    project: "ad-move",
    name: "AD Move · Mumbai Workstations -> Mumbai Business",
    kind: "pattern",
    priority: 10,
    region: "India",
    sourcePattern: "OU=Workstations,OU=Mumbai,OU=India,DC=colgate,DC=com",
    targetDestination: "OU=Business,OU=Mumbai,OU=India,DC=colgate,DC=com",
    includeSubtree: true,
    enabled: true,
    coveredOus: 5,
  },
  // DriveFlow
  {
    id: "DRV-P1",
    project: "driveflow",
    name: "DriveFlow · Restricted Exec Shared Drive Vault (Block)",
    kind: "protected",
    priority: 1,
    region: "All Regions",
    sourcePattern: "DRIVEFlow :: EXECUTIVE_FINANCE_VAULT",
    targetDestination: "Escalate to Security / Shared Drive Owners",
    includeSubtree: false,
    enabled: true,
    coveredOus: 2,
  },
  {
    id: "DRV-10",
    project: "driveflow",
    name: "DriveFlow · O: Drive Offline Sync -> Steps 1-4 Auto-Fix",
    kind: "pattern",
    priority: 10,
    region: "All Regions",
    sourcePattern: "DRIVEFlow :: O_DRIVE_OFFLINE_SYNC",
    targetDestination: "Run Cache Flush & Remount O: via Nexthink",
    includeSubtree: true,
    enabled: true,
    coveredOus: 14,
  },
  // SAP SSO
  {
    id: "SAP-P1",
    project: "sap-sso",
    name: "SAP SSO · Prod Basis Privileged Account (Block & Escalate)",
    kind: "protected",
    priority: 1,
    region: "All Regions",
    sourcePattern: "SAP_SSO :: PROD_BASIS_PRIVILEGED_CERT",
    targetDestination: "Escalate to SAP Basis L2 (INC-SAP-*)",
    includeSubtree: true,
    enabled: true,
    coveredOus: 1,
  },
  {
    id: "SAP-10",
    project: "sap-sso",
    name: "SAP SSO · Expired X.509 Cert -> Nexthink Re-Enroll",
    kind: "pattern",
    priority: 10,
    region: "All Regions",
    sourcePattern: "SAP_SSO :: SNC_CERT_EXPIRED",
    targetDestination: "Renew User Certificate & Verify SAP Login",
    includeSubtree: true,
    enabled: true,
    coveredOus: 8,
  },
  // Chrome
  {
    id: "CHR-P1",
    project: "chrome",
    name: "Chrome · Plant Kiosk Line Terminals (Block Auto-Restart)",
    kind: "protected",
    priority: 1,
    region: "All Regions",
    sourcePattern: "CHROME_CGBS :: PLANT_KIOSK_TERMINAL",
    targetDestination: "Escalate to Site OT / Plant Support",
    includeSubtree: true,
    enabled: true,
    coveredOus: 6,
  },
  {
    id: "CHR-10",
    project: "chrome",
    name: "Chrome · Crash on Startup -> Step 1 Silent Chrome Update",
    kind: "pattern",
    priority: 10,
    region: "All Regions",
    sourcePattern: "CHROME_CGBS :: CRASH_STEP1_SILENT_UPDATE",
    targetDestination: "Push Intune Chrome v131 Silent Update + Cache Fix",
    includeSubtree: true,
    enabled: true,
    coveredOus: 24,
  },
];

export const DEMO_AD_FOLDERS: DemoAdFolder[] = [
  { project: "ad-move", dn: "OU=Workstations,OU=Mumbai,OU=India,DC=colgate,DC=com", region: "India", site: "Mumbai", pathLabel: "India / Mumbai / Workstations", type: "SOURCE" },
  { project: "ad-move", dn: "OU=Business,OU=Mumbai,OU=India,DC=colgate,DC=com", region: "India", site: "Mumbai", pathLabel: "India / Mumbai / Business", type: "BUSINESS OU" },
  { project: "ad-move", dn: "OU=Servers,OU=Mumbai,OU=India,DC=colgate,DC=com", region: "India", site: "Mumbai", pathLabel: "India / Mumbai / Servers", type: "PROTECTED" },
  { project: "ad-move", dn: "OU=Workstations,OU=Piscataway,OU=US,DC=colgate,DC=com", region: "US", site: "Piscataway", pathLabel: "US / Piscataway / Workstations", type: "SOURCE" },
  { project: "ad-move", dn: "OU=Protected Workstations,OU=Piscataway,OU=US,DC=colgate,DC=com", region: "US", site: "Piscataway", pathLabel: "US / Piscataway / Protected Workstations", type: "PROTECTED" },
  { project: "driveflow", dn: "DRIVEFlow :: O_DRIVE_OFFLINE_SYNC", region: "All Regions", site: "Google DriveFS", pathLabel: "DriveFlow / Steps 1-4 / O: Drive Cache Reset", type: "PLAYBOOK" },
  { project: "driveflow", dn: "DRIVEFlow :: EXECUTIVE_FINANCE_VAULT", region: "All Regions", site: "Shared Drive Vault", pathLabel: "DriveFlow / Restricted / Executive Finance Vault", type: "PROTECTED" },
  { project: "sap-sso", dn: "SAP_SSO :: SNC_CERT_EXPIRED", region: "All Regions", site: "PKI Store", pathLabel: "SAP SSO / Auto-Renew X.509 SNC Certificate", type: "PLAYBOOK" },
  { project: "sap-sso", dn: "SAP_SSO :: PROD_BASIS_PRIVILEGED_CERT", region: "All Regions", site: "ERP Prod", pathLabel: "SAP SSO / Protected / Basis Privileged Profiles", type: "PROTECTED" },
  { project: "chrome", dn: "CHROME_CGBS :: CRASH_STEP1_SILENT_UPDATE", region: "All Regions", site: "Intune + Nexthink", pathLabel: "Chrome CGBS / Step 1 / Silent Update v131", type: "PLAYBOOK" },
  { project: "chrome", dn: "CHROME_CGBS :: PLANT_KIOSK_TERMINAL", region: "All Regions", site: "Factory Floor", pathLabel: "Chrome CGBS / Protected / Plant Kiosk Terminals", type: "PROTECTED" },
];

export const INITIAL_CONNECTORS: DemoConnectorConfig[] = [
  {
    id: "cfg-comm100",
    projects: ["ad-move", "driveflow", "sap-sso", "chrome"],
    group: "integrations",
    title: "Comm100 Integration & Quota Limits",
    subtitle: "Inbound webhooks, visitor SSO identity, chat caps & AI credits",
    isDefaultChanged: true,
    status: "Armed",
    environment: "Production",
    platformRole: "Shared Conversational Front-End (All 4 Projects)",
    syncInterval: "Real-time webhooks",
    lastSync: "Today, 10:24 AM",
    authMethod: "HMAC-SHA256 Signing Secret",
    authOptions: ["Unverified (Dev Demo Only)", "Bearer Token / X-API-Key Header", "HMAC-SHA256 Signing Secret"],
    endpointUrl: "https://dash15.comm100.io/api/v1/webhooks",
    secretValue: "c100_whsec_live_4482a9d3f011e",
    scopes: ["Users & Identity", "Conversation Transcripts", "Webhook Signing"],
    availableScopes: ["Users & Identity", "Conversation Transcripts", "Webhook Signing", "Outbound REST OAuth", "Auto-Close Solved Chats"],
    impactHint:
      "If you change it: Switching to Unverified allows unsigned test calls; Concurrent chat caps and AI credit thresholds protect your paid Comm100 seat plan.",
    extraParams: {
      siteId: "90009173",
      maxConcurrentChats: 10,
      monthlyChatAllowance: 2500,
      quotaWarningPct: 80,
      aiCreditDailyCap: 50000,
      limitFallback: "Open ITSM Ticket Directly & Notify User",
    },
  },
  {
    id: "cfg-ad-ldaps",
    projects: ["ad-move"],
    group: "integrations",
    title: "Active Directory (LDAPS)",
    subtitle: "Encrypted directory relocation & OU sync (AD Move)",
    status: "Connected",
    environment: "Production",
    platformRole: "Directory Execution Engine",
    syncInterval: "Every 15 minutes",
    lastSync: "Today, 10:20 AM",
    authMethod: "Service Account (LDAPS Port 636)",
    authOptions: ["Service Account (LDAPS Port 636)", "gMSA Kerberos / LDAPS"],
    endpointUrl: "ldaps://corp-ad.colgate.com:636",
    secretValue: "svc_ad_move_prod_key_9f8a1b2c",
    scopes: ["Users & Identity", "Security Groups", "Move Computer Objects"],
    availableScopes: ["Users & Identity", "Security Groups", "Move Computer Objects", "OU Tree Sync", "Strict TLS CA Verify"],
    impactHint: "If you change it: Direct computer moves use this service account. Disabling strict TLS verification lowers transport security.",
  },
  {
    id: "cfg-nexthink",
    projects: ["driveflow", "sap-sso", "chrome"],
    group: "integrations",
    title: "Nexthink Remote Actions & DEX",
    subtitle: "Endpoint online check, diagnostics & script execution (DriveFlow, SAP SSO, Chrome)",
    status: "Connected",
    environment: "Production",
    platformRole: "Endpoint Remediation Engine",
    syncInterval: "Real-time API + 5m telemetry",
    lastSync: "Today, 10:22 AM",
    authMethod: "OAuth 2.0 Client Credentials",
    authOptions: ["OAuth 2.0 Client Credentials", "Bearer API Token"],
    endpointUrl: "https://colgate-eu.api.nexthink.cloud/api/v1/act",
    secretValue: "nxt_oauth_secret_55b2e91f",
    scopes: ["Endpoint Online Check", "Run Remote Actions", "Read Binary Crash Metrics"],
    availableScopes: ["Endpoint Online Check", "Run Remote Actions", "Read Binary Crash Metrics", "Installed Chrome Version", "Network Drop Telemetry"],
    impactHint: "If you change it: DriveFlow, SAP SSO, and Chrome remote fixes depend on Nexthink confirming endpoints are online first.",
  },
  {
    id: "cfg-gdrive",
    projects: ["driveflow"],
    group: "integrations",
    title: "Google Shared Drive API (DriveFlow)",
    subtitle: "Shared Drive ACL & membership lookup for O: Drive workflows",
    status: "Connected",
    environment: "Production",
    platformRole: "Drive Entitlement Lookup",
    syncInterval: "Every 10 minutes",
    lastSync: "Today, 10:18 AM",
    authMethod: "Google Service Account (Domain-Wide Delegation)",
    authOptions: ["Google Service Account (Domain-Wide Delegation)", "OAuth 2.0 App"],
    endpointUrl: "https://www.googleapis.com/drive/v3/drives",
    secretValue: "gdrive_sa_private_key_31a8f0c",
    scopes: ["Read Shared Drives", "Inspect ACL Memberships"],
    availableScopes: ["Read Shared Drives", "Inspect ACL Memberships", "Audit Drive Quotas"],
    impactHint: "If you change it: DriveFlow cannot verify if a requester owns O: Shared Drive access in Step 1.",
  },
  {
    id: "cfg-sap-pki",
    projects: ["sap-sso"],
    group: "integrations",
    title: "SAP Secure Login & Enterprise PKI",
    subtitle: "X.509 client certificate renewal & SNC validation (SAP SSO)",
    status: "Connected",
    environment: "Production",
    platformRole: "SAP Certificate Authority Integration",
    syncInterval: "Event-driven",
    lastSync: "Today, 10:16 AM",
    authMethod: "mTLS Client Certificate",
    authOptions: ["mTLS Client Certificate", "OAuth 2.0 + SAML Bearer"],
    endpointUrl: "https://pki-snc.colgate.com/api/v2/certificates",
    secretValue: "sap_pki_client_secret_90e21",
    scopes: ["Issue Standard User Cert", "Validate SNC Binding"],
    availableScopes: ["Issue Standard User Cert", "Validate SNC Binding", "Revoke Expired Tokens"],
    impactHint: "If you change it: Disabling SNC validation skips checking whether the user certificate matches their SAP SU01 identity.",
  },
  {
    id: "cfg-intune",
    projects: ["driveflow", "chrome"],
    group: "integrations",
    title: "Microsoft Intune Policy & App Push",
    subtitle: "Silent Chrome updates & DriveFS package remediation",
    status: "Connected",
    environment: "Production",
    platformRole: "Software & Extension Governance",
    syncInterval: "Every 30 minutes",
    lastSync: "Today, 10:10 AM",
    authMethod: "Azure AD Managed Identity (Graph)",
    authOptions: ["Azure AD Managed Identity (Graph)", "App Registration Secret"],
    endpointUrl: "https://graph.microsoft.com/v1.0/deviceManagement",
    secretValue: "intune_graph_managed_id_19c",
    scopes: ["DeviceManagementApps.ReadWrite", "Read Pinned Extensions"],
    availableScopes: ["DeviceManagementApps.ReadWrite", "Read Pinned Extensions", "Push Win32 App Sync"],
    impactHint: "If you change it: Chrome Step 1 Silent Update and DriveFS package repair rely on Intune app sync.",
  },
  {
    id: "cfg-itsm",
    projects: ["ad-move", "driveflow", "sap-sso", "chrome"],
    group: "integrations",
    title: "ITSM Ticketing (ServiceNow / Jira)",
    subtitle: "Auto-open tracking tickets & auto-close on completion (All Projects)",
    status: "Connected",
    environment: "Production",
    platformRole: "Shared Ticketing & Escalation Ledger",
    syncInterval: "Real-time REST API",
    lastSync: "Today, 10:19 AM",
    authMethod: "OAuth 2.0 Client Credentials",
    authOptions: ["Bearer / API Token", "Basic Auth (Service Account)", "OAuth 2.0 Client Credentials"],
    endpointUrl: "https://colgate.service-now.com/api/now/table/incident",
    secretValue: "sn_oauth_prod_secret_88c31a92",
    scopes: ["ITSM Incident Sync", "Auto-Close on Completion", "Immutable Audit Ledger"],
    availableScopes: ["ITSM Incident Sync", "Auto-Close on Completion", "Immutable Audit Ledger", "Duplicate Ticket Pre-Check"],
    impactHint: "If you change it: Disabling auto-close leaves resolved automation tickets open for manual closure by IT Ops.",
  },
  {
    id: "cfg-smtp",
    projects: ["ad-move", "driveflow", "sap-sso", "chrome"],
    group: "integrations",
    title: "Email / SMTP & LLM Eval Alerts",
    subtitle: "Escalation & eval regression notifications for Regional Support Teams",
    status: "Connected",
    environment: "Production",
    platformRole: "Outbound Alert Relay",
    syncInterval: "Event-driven",
    lastSync: "Today, 10:15 AM",
    authMethod: "STARTTLS Authenticated Relay",
    authOptions: ["Simulated Log", "STARTTLS Authenticated Relay", "Microsoft Graph Mail.Send"],
    endpointUrl: "smtp://smtp-relay.colgate.com:587",
    secretValue: "smtp_relay_secret_7710a3b",
    scopes: ["Escalation Alerts", "Quota Warning Alerts", "Dual-Admin Approval Alerts"],
    availableScopes: ["Escalation Alerts", "Quota Warning Alerts", "Dual-Admin Approval Alerts", "Eval Score Drops"],
    impactHint: "If you change it: Switching to Simulated Log pauses real emails when Guardrail blocks or quota caps occur.",
  },
];

export const INITIAL_PENDING_APPROVALS: PendingApprovalItem[] = [
  {
    id: "APR-01",
    project: "ad-move",
    settingKey: "guardDisabledOnly",
    settingTitle: "AD Move · Allow Override for Recently Terminated (Enabled) Accounts",
    requestedBy: "admin",
    requestedAt: "Today, 10:05 AM",
    beforeVal: "Strict Disabled Accounts Only (ON)",
    afterVal: "Disabled Accounts Only (OFF — Risk Warning)",
    reason: "Temporary test window requested for emergency decommission batch (requires second admin sign-off).",
  },
  {
    id: "APR-02",
    project: "sap-sso",
    settingKey: "sapQuietCertRenew",
    settingTitle: "SAP SSO · Allow Certificate Renewal Without User Prompt on Idle Laptops",
    requestedBy: "admin",
    requestedAt: "Today, 10:18 AM",
    beforeVal: "Require Interactive User Confirmation (ON)",
    afterVal: "Silent Background Renew on VPN (ON)",
    reason: "Reduce SAP GUI interruption retries for EMEA/LATAM remote staff.",
  },
];

export const INITIAL_CONFIG_VERSIONS: ConfigVersionItem[] = [
  {
    version: "Version 3 (current)",
    savedAt: "10 Dec, 09:40",
    actor: "admin2",
    note: "Unified Comm100 HMAC-SHA256 verification, chat quota caps & AI credit guardrail",
    diffs: [
      { field: "Comm100 Webhook Auth Method", before: "Unverified (Dev Demo)", after: "HMAC-SHA256 Signing Secret" },
      { field: "Monthly Comm100 Chat Allowance", before: "1000", after: "2500" },
    ],
  },
  {
    version: "Version 2",
    savedAt: "08 Dec, 16:15",
    actor: "admin",
    note: "Added P1 guardrails across AD Move, SAP Basis, DriveFlow Vault & Plant Kiosks",
    diffs: [
      { field: "ITSM Auto-Close on Completion", before: "Off", after: "On" },
      { field: "Protected Guardrails Across All 4 Apps", before: "1 active", after: "5 active" },
    ],
  },
  {
    version: "Version 1",
    savedAt: "02 Dec, 11:00",
    actor: "admin",
    note: "Initial multi-project IT Automation Platform baseline",
    diffs: [{ field: "Platform Connectors", before: "Local Mock", after: "LDAPS + Nexthink + Google Drive + SAP PKI" }],
  },
];

export const INITIAL_AUDIT_DIFFS: AuditDiffEntry[] = [
  {
    id: "AUD-1006",
    project: "chrome",
    action: "Completed Step 1 Silent Chrome Update",
    category: "Ticket",
    actor: "neha.kapoor@colgate.com",
    timestamp: "2026-12-10 10:14 UTC",
    target: "CHR-55102 · WS-IN-CHM88",
    summary: "Pushed Chrome v131 silent update via Intune/Nexthink and auto-closed CHR-55102 (Eval 6/6).",
    diffs: [
      { field: "Chrome Build", before: "129.0.6668", after: "131.0.6778" },
      { field: "Ticket Status", before: "OPENED", after: "AUTO-CLOSED" },
    ],
  },
  {
    id: "AUD-1005",
    project: "driveflow",
    action: "Remounted O: Shared Drive",
    category: "Ticket",
    actor: "alex.kim@colgate.com",
    timestamp: "2026-12-10 10:04 UTC",
    target: "DRV-20411 · WS-US-DRV04",
    summary: "Cleared DriveFS token cache in Step 3 and restored O:\\Finance-NA mount.",
    diffs: [
      { field: "DriveFS Mount Status", before: "OFFLINE", after: "MOUNTED (O:)" },
    ],
  },
  {
    id: "AUD-1004",
    project: "ad-move",
    action: "Relocated WS-IN-2036",
    category: "Ticket",
    actor: "priya.rao@colgate.com",
    timestamp: "2026-12-10 10:12 UTC",
    target: "REQ-00148 · WS-IN-2036",
    summary: "Direct LDAPS relocation completed and tracking ticket auto-closed.",
    diffs: [
      { field: "Distinguished Name OU", before: "India / Mumbai / Workstations", after: "India / Mumbai / Business" },
      { field: "Ticket Status", before: "OPENED", after: "AUTO-CLOSED" },
    ],
  },
  {
    id: "AUD-1003",
    project: "sap-sso",
    action: "Renewed SAP X.509 SNC Certificate",
    category: "Ticket",
    actor: "marta.klein@colgate.com",
    timestamp: "2026-12-10 10:01 UTC",
    target: "SAP-88310 · LT-EMEA-442",
    summary: "Issued fresh user SNC certificate via PKI & verified SAP GUI SSO.",
    diffs: [
      { field: "SNC Cert Status", before: "EXPIRED", after: "VALID (365d)" },
    ],
  },
  {
    id: "AUD-1002",
    project: "shared",
    action: "Updated Comm100 Auth & Quota",
    category: "Config",
    actor: "admin2",
    timestamp: "2026-12-10 09:40 UTC",
    target: "Comm100 Integration & Quota Limits",
    summary: "Enabled HMAC-SHA256 verification and updated monthly chat + AI credit limits.",
    diffs: [
      { field: "Webhook Auth Method", before: "Unverified", after: "HMAC-SHA256" },
      { field: "Monthly Chat Allowance", before: "1000", after: "2500" },
    ],
  },
];

export const INITIAL_SESSION_TRAILS: SessionTrailDay[] = [
  {
    id: "DAY-TODAY",
    dayLabel: "Today · Thursday, 10 Dec 2026",
    actionsCount: 4,
    clicksCount: 7,
    events: [
      { time: "10:15:02", kind: "SIGN-IN", detail: "Signed in to Colgate IT Automation Console", actor: "admin" },
      { time: "10:16:10", kind: "PAGE", detail: "Opened System & Config -> Comm100 Integration", actor: "admin" },
      { time: "10:17:45", kind: "CHANGE", detail: "Submitted Guardrail changes to Waiting for Approval (APR-01, APR-02)", actor: "admin" },
      { time: "10:19:20", kind: "EXPORT", detail: "Exported Cross-Project Tickets CSV", actor: "admin" },
    ],
  },
  {
    id: "DAY-YEST",
    dayLabel: "Yesterday · Wednesday, 9 Dec 2026",
    actionsCount: 3,
    clicksCount: 5,
    events: [
      { time: "15:10:00", kind: "SIGN-IN", detail: "Signed in as Second Admin", actor: "admin2" },
      { time: "15:11:30", kind: "CHANGE", detail: "Approved Version 3 Comm100 Quota & AI Credit Limits", actor: "admin2" },
      { time: "15:14:12", kind: "PAGE", detail: "Reviewed Reports & Immutable Audit Diffs", actor: "admin2" },
    ],
  },
];
