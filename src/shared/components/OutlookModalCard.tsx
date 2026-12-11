import { ReactNode, useEffect } from "react";
import { X } from "lucide-react";

interface OutlookModalCardProps {
  title: string;
  subtitle?: string;
  titleId: string;
  wide?: boolean;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * Neutral Outlook / Fluent-style floating modal dialog with Escape & backdrop dismissal.
 */
export function OutlookModalCard({
  title,
  subtitle,
  titleId,
  wide = false,
  onClose,
  footer,
  children,
}: OutlookModalCardProps) {
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`modal-dialog modal-card ${wide ? "modal-card-wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="modal-card-header">
          <div>
            <h2 id={titleId} className="modal-title" style={{ margin: 0 }}>
              {title}
            </h2>
            {subtitle && <p className="modal-card-subtitle">{subtitle}</p>}
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-card-body">{children}</div>

        {footer && <div className="modal-card-footer">{footer}</div>}
      </div>
    </div>
  );
}

