import { downloadCsv, type CsvColumn } from "../../lib/csv";
import { Button } from "./Button";
import { DownloadIcon } from "./icons";

interface ExportButtonProps<T> {
  /** File name without date or extension, for example `audits`. */
  name: string;
  asOf: string;
  rows: readonly T[];
  columns: CsvColumn<T>[];
}

/** Downloads the visible rows, in their current order, as CSV. */
export function ExportButton<T>({
  name,
  asOf,
  rows,
  columns,
}: ExportButtonProps<T>) {
  return (
    <Button
      size="sm"
      disabled={rows.length === 0}
      onClick={() => downloadCsv(`risklens-${name}-${asOf}.csv`, rows, columns)}
    >
      <DownloadIcon className="h-3.5 w-3.5" />
      Export CSV
    </Button>
  );
}
