export type CsvValue = string | number | boolean | null | undefined;

export interface CsvColumn<T> {
  header: string;
  value: (row: T) => CsvValue;
}

function escapeCell(value: CsvValue): string {
  if (value === null || value === undefined) {
    return "";
  }
  let text = String(value);
  // Spreadsheets run text starting with these characters as a formula. A
  // leading apostrophe keeps it as text; real numbers are left untouched.
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function toCsv<T>(rows: readonly T[], columns: CsvColumn<T>[]): string {
  return [
    columns.map((column) => escapeCell(column.header)),
    ...rows.map((row) => columns.map((column) => escapeCell(column.value(row)))),
  ]
    .map((cells) => cells.join(","))
    .join("\r\n");
}

/** Saves the rows as a UTF-8 CSV that Excel opens with correct characters. */
export function downloadCsv<T>(
  filename: string,
  rows: readonly T[],
  columns: CsvColumn<T>[],
): void {
  const blob = new Blob(["\uFEFF", toCsv(rows, columns)], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  // Revoking immediately can cancel the download in some browsers.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
