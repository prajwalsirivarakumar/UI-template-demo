import { FormEvent, useEffect, useRef, useState } from "react";
import { Lock, AlertCircle, ShieldAlert } from "lucide-react";

interface AuthModalProps {
  mode: "initial" | "expired" | "unauthorized";
  username: string;
  onUsernameChange: (value: string) => void;
  onSubmitCredentials: (username: string, password: string) => Promise<{ ok: boolean; error?: string; state?: string }>;
  onCancelRecovery?: () => void;
  onSignOut?: () => void;
  cancelledState: boolean;
  onReopenSignIn: () => void;
  appName?: string;
  accountHint?: string;
}

export function AuthModal({
  mode,
  username,
  onUsernameChange,
  onSubmitCredentials,
  onCancelRecovery,
  onSignOut,
  cancelledState,
  onReopenSignIn,
  appName = "Comm100 Ops Console",
  accountHint,
}: AuthModalProps) {
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [errorState, setErrorState] = useState<string | null>(null);
  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Focus appropriate input on mount and strictly clear password on unmount or dismissal
  useEffect(() => {
    setPassword("");
    if (mode === "expired" && username) {
      passwordRef.current?.focus();
    } else if (mode !== "unauthorized") {
      usernameRef.current?.focus();
    }
    return () => {
      setPassword("");
    };
  }, [mode]);

  // Basic focus trap and Escape handling for in-place recovery modal
  useEffect(() => {
    if (cancelledState) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && mode === "expired" && onCancelRecovery) {
        e.preventDefault();
        setPassword("");
        onCancelRecovery();
      } else if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cancelledState, mode, onCancelRecovery]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setErrorText(null);
    setErrorState(null);
    setSubmitting(true);
    try {
      const result = await onSubmitCredentials(username.trim(), password);
      if (!result.ok) {
        setErrorText(result.error || "Authentication failed.");
        setErrorState(result.state || "invalid");
        setPassword("");
      } else {
        setPassword("");
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (mode === "unauthorized") {
    return (
      <div className="modal-backdrop" role="presentation">
        <div className="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-denied-title" ref={dialogRef}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", color: "var(--intent-danger)" }}>
            <ShieldAlert size={18} strokeWidth={2} aria-hidden="true" />
            <h1 id="auth-denied-title" className="modal-title" style={{ margin: 0 }}>
              Access Denied
            </h1>
          </div>
          <p style={{ margin: "0 0 16px", color: "var(--text-secondary)" }}>
            Account <strong>{username}</strong> signed in, but is not authorized to view {appName} data.
          </p>
          <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
            {onSignOut && (
              <button type="button" className="btn btn-primary" onClick={onSignOut}>
                Sign out and switch account
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (cancelledState) {
    return (
      <main className="viewport-gate" role="main" aria-label="Session paused">
        <section className="viewport-gate-card">
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
            <Lock size={18} strokeWidth={2} aria-hidden="true" />
            <h1 className="modal-title" style={{ margin: 0 }}>Session locked</h1>
          </div>
          <p style={{ margin: "0 0 16px", color: "var(--text-secondary)" }}>
            Protected records remain hidden until you reauthenticate. Your current navigation bookmark stays parked in memory.
          </p>
          <div style={{ display: "flex", gap: "8px" }}>
            <button type="button" className="btn btn-primary" onClick={onReopenSignIn}>
              Reopen sign-in
            </button>
            {onSignOut && (
              <button type="button" className="btn" onClick={onSignOut}>
                Sign out
              </button>
            )}
          </div>
        </section>
      </main>
    );
  }

  const card = (
    <div
      className="modal-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-dialog-title"
      ref={dialogRef}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
        <Lock size={18} strokeWidth={2} aria-hidden="true" />
        <h1 id="auth-dialog-title" className="modal-title" style={{ margin: 0 }}>
          {mode === "expired" ? "Session expired — Sign in to resume" : `Sign in to ${appName}`}
        </h1>
      </div>
      <p style={{ margin: "0 0 16px", color: "var(--text-secondary)" }}>
        {mode === "expired"
          ? "Reauthenticate with the same account to restore your active selection, filters, and scroll position, or switch accounts to start cleanly."
          : "Enter your directory username (bare username or full email) and passcode."}
      </p>

      {errorText && (
        <div className="state-banner danger" role="alert" style={{ marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
          <AlertCircle size={15} strokeWidth={2} aria-hidden="true" />
          <span>
            {errorState ? `[${errorState}] ` : ""}
            {errorText}
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-field">
          <label className="form-label" htmlFor="auth-username">
            Username or Email
          </label>
          <input
            ref={usernameRef}
            id="auth-username"
            name="username"
            type="text"
            autoComplete="username"
            required
            className="form-input"
            value={username}
            onChange={(e) => onUsernameChange(e.target.value)}
            placeholder="admin or admin@colgate.com"
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="auth-password">
            Passcode
          </label>
          <input
            ref={passwordRef}
            id="auth-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="form-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter directory passcode"
          />
        </div>

        <p style={{ margin: "0 0 14px", fontSize: "11px", color: "var(--text-muted)" }}>
          {accountHint ? (
            accountHint
          ) : (
            <>
              Local dev directory accounts: <code>admin</code> / <code>admin@colgate.com</code>, <code>ops</code> / <code>ops@colgate.com</code> (plus <code>noperm</code> / <code>locked</code> state test accounts).
            </>
          )}
        </p>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
          {mode === "expired" && onCancelRecovery && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                setPassword("");
                onCancelRecovery();
              }}
            >
              Cancel
            </button>
          )}
          {mode === "expired" && onSignOut && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setPassword("");
                onSignOut();
              }}
            >
              Sign out
            </button>
          )}
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </div>
      </form>
    </div>
  );

  if (mode === "expired") {
    return (
      <div className="modal-backdrop" role="presentation">
        {card}
      </div>
    );
  }

  return (
    <main className="viewport-gate" role="main" aria-label="Sign in">
      {card}
    </main>
  );
}

