export interface TableColumn<T> {
  key: string;
  header: string;
  /** Displayed string value without CSS ellipsis truncation. */
  getDisplayValue: (row: T) => string;
  /** Structured export value: numbers remain numbers, blanks stay "", 0 stays 0. */
  getExportValue?: (row: T) => string | number;
}

const FORMULA_PREFIX_RE = /^[=+\-@]/;

export function sanitizeFilename(name: string, suffix: string): string {
  const cleanName = name
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "export";
  const cleanSuffix = suffix
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "data";
  return `${cleanName}-${cleanSuffix}.csv`;
}

/**
 * Guard spreadsheet formula injection only inside workbook/CSV exports.
 * Never alter plain-text clipboard strings.
 */
export function toWorkbookCell(rawValue: string | number | null | undefined): string {
  if (rawValue === null || rawValue === undefined) {
    return "";
  }
  if (typeof rawValue === "number") {
    return Number.isFinite(rawValue) ? String(rawValue) : "";
  }
  const str = String(rawValue);
  if (str === "") {
    return "";
  }
  const safe = FORMULA_PREFIX_RE.test(str) ? `'${str}` : str;
  if (safe.includes(",") || safe.includes('"') || safe.includes("\n") || safe.includes("\r")) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildClipboardTableText<T>(
  rows: readonly T[],
  columns: readonly TableColumn<T>[],
): string {
  const headerLine = columns.map((c) => c.header).join("\t");
  const bodyLines = rows.map((row) =>
    columns
      .map((col) => col.getDisplayValue(row).replace(/[\t\r\n]+/g, " "))
      .join("\t"),
  );
  return [headerLine, ...bodyLines].join("\n");
}

export function buildCsvTableText<T>(
  rows: readonly T[],
  columns: readonly TableColumn<T>[],
): string {
  const headerLine = columns.map((c) => toWorkbookCell(c.header)).join(",");
  const bodyLines = rows.map((row) =>
    columns
      .map((col) => {
        const val = col.getExportValue ? col.getExportValue(row) : col.getDisplayValue(row);
        return toWorkbookCell(val);
      })
      .join(","),
  );
  return [headerLine, ...bodyLines].join("\r\n");
}

export function triggerCsvDownload(filename: string, csvText: string): boolean {
  try {
    const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

