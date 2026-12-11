export const MIN_SUPPORTED_VIEWPORT_WIDTH = 900;
export const MIN_SUPPORTED_VIEWPORT_HEIGHT = 600;
export const NAV_DRAWER_MAX_WIDTH = 900;
export const NAV_AUTO_COLLAPSE_MAX_WIDTH = 1440;

export const PANEL_1_DEFAULT_WIDTH = 220;
export const PANEL_1_COLLAPSED_WIDTH = 56;
export const PANEL_1_MIN_WIDTH = 180;
export const PANEL_1_MAX_WIDTH = 320;

export const PANEL_2_MIN_WIDTH = 360;
export const PANEL_2_MAX_WIDTH = 600;
export const PANEL_3_MIN_WIDTH = 480;

export type ViewportMode = "narrow" | "compact" | "wide";

export function isViewportSupported(width: number, height: number): boolean {
  return width >= MIN_SUPPORTED_VIEWPORT_WIDTH && height >= MIN_SUPPORTED_VIEWPORT_HEIGHT;
}

/** Strict half-open bounds: < 900 narrow, 900..1439 compact, >= 1440 wide. */
export function getViewportMode(width: number): ViewportMode {
  if (width < NAV_DRAWER_MAX_WIDTH) {
    return "narrow";
  }
  if (width < NAV_AUTO_COLLAPSE_MAX_WIDTH) {
    return "compact";
  }
  return "wide";
}

export function clamp(value: number, min: number, max: number): number {
  if (max < min) {
    return min;
  }
  return Math.min(max, Math.max(min, value));
}

export function defaultPanel2Width(viewportWidth: number): number {
  return Math.round(clamp(viewportWidth * 0.25, PANEL_2_MIN_WIDTH, 480));
}

export function clampSavedPanel1(width: number): number {
  return Math.round(clamp(width, PANEL_1_MIN_WIDTH, PANEL_1_MAX_WIDTH));
}

export function clampSavedPanel2(width: number): number {
  return Math.round(clamp(width, PANEL_2_MIN_WIDTH, PANEL_2_MAX_WIDTH));
}

export interface DisplayedWidths {
  mode: ViewportMode;
  navUsesOverlay: boolean;
  displayedPanel1: number;
  displayedPanel2: number;
}

/**
 * Compute visible pane widths cleanly without shrinking saved widths.
 * Splitter hit areas overlay the seam and are excluded from the width sum.
 */
export function computeDisplayedWidths(params: {
  viewportWidth: number;
  savedPanel1: number;
  savedPanel2: number;
  wideCollapsed: boolean;
}): DisplayedWidths {
  const mode = getViewportMode(params.viewportWidth);
  const navUsesOverlay = mode === "compact";

  let displayedPanel1 = PANEL_1_COLLAPSED_WIDTH;
  if (!navUsesOverlay && !params.wideCollapsed) {
    const p1Max = Math.min(PANEL_1_MAX_WIDTH, params.viewportWidth - PANEL_2_MIN_WIDTH - PANEL_3_MIN_WIDTH);
    displayedPanel1 = clamp(params.savedPanel1, PANEL_1_MIN_WIDTH, p1Max);
  }

  const p2Max = Math.min(PANEL_2_MAX_WIDTH, params.viewportWidth - displayedPanel1 - PANEL_3_MIN_WIDTH);
  const displayedPanel2 = clamp(params.savedPanel2, PANEL_2_MIN_WIDTH, p2Max);

  return {
    mode,
    navUsesOverlay,
    displayedPanel1,
    displayedPanel2,
  };
}

