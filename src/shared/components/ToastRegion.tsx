import { CheckCircle2, AlertCircle, X } from "lucide-react";

export interface ToastItem {
  id: string;
  message: string;
  kind: "info" | "error";
}

interface ToastRegionProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastRegion({ toasts, onDismiss }: ToastRegionProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-region" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-card ${toast.kind === "error" ? "error" : ""}`} role="status">
          <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", minWidth: 0 }}>
            {toast.kind === "error" ? (
              <AlertCircle size={15} strokeWidth={2} style={{ color: "var(--intent-danger)", flexShrink: 0, marginTop: "1px" }} aria-hidden="true" />
            ) : (
              <CheckCircle2 size={15} strokeWidth={2} style={{ color: "var(--intent-success)", flexShrink: 0, marginTop: "1px" }} aria-hidden="true" />
            )}
            <span style={{ fontSize: "12px", lineHeight: "16px", wordBreak: "break-word" }}>{toast.message}</span>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Dismiss notification"
            onClick={() => onDismiss(toast.id)}
          >
            <X size={14} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}

