# IT Automation Admin Console — Unified Template UI

A standalone React + TypeScript + Vite three-panel Outlook-style Admin Console template built for **Comm100 + IT Automation** teams (**AD Move**, **DriveFlow O: Drive**, **SAP SSO**, **Chrome Support CGBS**, and any future support automation workflow).

All data in this template runs strictly in client-side state (`src/data/demoUiData.ts`) — zero backend or database setup required to run or customize.

---

## Quick Start

```bash
git clone https://github.com/prajwalsirivarakumar/UI-template-demo.git
cd UI-template-demo
npm install
npm run dev
```

Open **http://localhost:5173/** in Chrome/Edge/Firefox (`>= 900x600` viewport).

### Demo Sign-In Accounts
- **Primary Admin:** username `admin`, password `demo`
- **Second Admin (Dual-Admin Approver):** username `admin2`, password `demo`  
  *(Use `admin2` to approve/reject risky changes queued in **System & Config -> Waiting for Approval**.)*

---

## Key UX Features Included
- **Use-Case / Project Switcher (Top Left):** Toggle live between **`All Projects`** and individual project views (**`AD Move`**, **`DriveFlow (O: Drive)`**, **`SAP SSO`**, **`Chrome (CGBS)`**).
- **Three-Panel Enterprise Shell (`tokens.css` & `shell.css`):**
  - Resizable Panel 1 navigation rail (auto-collapses to an overlay flyout `< 1440px`), Panel 2 compact stream with Quick Filter Chips + Search (`/`), Panel 3 detail workspace, Light & Dark theme toggle, and supported viewport gate (`>= 900x600`).
- **Executive Overview:** KPI rollup cards, cross-project & regional bar charts, and clickable **Needs Attention** cards.
- **All Tickets (`What Happened`, `Why It Failed`, Evals & Trace):** Plain-English summary banners, step cards with 1-click Copy, masked PII `Reveal`, `Eval Scorecard` + `Re-run Eval`, `Smart Copy`, full `Transcript`, `Visitor & Context`, `Raw Webhooks & JSON`, and per-ticket `Audit Timeline`.
- **User Access (RBAC):** `Included` vs `Excluded` groups, clickable region/scope pills, removable `email ×` exclusion tag chips, and **`Effective Access Preview`** dry-run lookup modal.
- **Policies & Rules:** **`Browse Resources`** searchable picker modal (`Use Source` / `Use Target`) and **`Test Rule Precedence`** dry-run simulator (`P1–P9` guardrails always run before `P10+` rules).
- **System & Config:** Global **`Pause Automation`** kill switch, **`Waiting for Approval`** Dual-Admin queue, standardized Connector Cards (`Show`/`Hide` secret, auth dropdown, scope chips, Comm100 quota & AI credit limits, `Test Connection`, `Copy Config JSON`, `"If you change it:"` impact hints), **Configuration History** with diffs + rollback, and embedded **Runtime Telemetry & DB Health**.
- **Reports & Audit History:** Exportable CSV tables, read-only **`Before -> After`** immutable diffs, and live-updating chronological **Admin Session Trail**.

---

## Customizing for Your Own Project

Edit `src/data/demoUiData.ts` to swap in your automation's workflows:
1. `DEMO_PROJECTS` — Project metadata, KPI numbers, and `Test Rule Precedence` sample triggers.
2. `INITIAL_DEMO_TICKETS` — Sample ticket summaries, step cards, eval checks, transcripts, and webhook JSON.
3. `INITIAL_DEMO_RBAC` — Authorized groups/roles and explicit exclusion chips.
4. `INITIAL_DEMO_OU_RULES` & `DEMO_AD_FOLDERS` — Guardrail/policy rules (`kind: "protected" | "pattern"`) and picker resources.
5. `INITIAL_CONNECTORS` — Connector cards, auth methods, scopes, and quota settings.

## Production Build

```bash
npm run build
```

For sub-path hosting (such as `/demo-ui/`):

```bash
VITE_BASE_PATH=/demo-ui/ npm run build
```

