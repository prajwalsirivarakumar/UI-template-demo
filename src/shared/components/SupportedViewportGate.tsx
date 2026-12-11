import { Monitor } from "lucide-react";
import {
  MIN_SUPPORTED_VIEWPORT_HEIGHT,
  MIN_SUPPORTED_VIEWPORT_WIDTH,
} from "../constants/layout";

interface SupportedViewportGateProps {
  width: number;
  height: number;
  productName?: string;
}

export function SupportedViewportGate({
  width,
  height,
  productName = "Comm100 Ops Console",
}: SupportedViewportGateProps) {
  return (
    <main className="viewport-gate" role="main" aria-label="Viewport size requirement">
      <section className="viewport-gate-card">
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
          <Monitor size={18} strokeWidth={2} aria-hidden="true" />
          <h1 style={{ fontSize: "16px", fontWeight: 700, margin: 0 }}>
            {productName} requires a larger screen
          </h1>
        </div>
        <p style={{ margin: "0 0 12px", color: "var(--text-secondary)", fontSize: "12px" }}>
          Maximize this window or move it to a larger display before accessing the workspace.
        </p>
        <div className="kv-grid">
          <div className="kv-field">
            <div className="kv-label">Current viewport</div>
            <div className="kv-value tabular-nums">
              {width} × {height} px
            </div>
          </div>
          <div className="kv-field">
            <div className="kv-label">Minimum supported</div>
            <div className="kv-value tabular-nums">
              {MIN_SUPPORTED_VIEWPORT_WIDTH} × {MIN_SUPPORTED_VIEWPORT_HEIGHT} px
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

