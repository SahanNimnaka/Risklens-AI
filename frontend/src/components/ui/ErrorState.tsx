import { ApiError } from "../../api/client";
import { cx } from "../../lib/cx";
import { Button } from "./Button";
import { AlertCircleIcon } from "./icons";

interface ErrorStateProps {
  error?: ApiError | string | null;
  title?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  error,
  title = "Unable to load data",
  onRetry,
  className,
}: ErrorStateProps) {
  const message =
    typeof error === "string"
      ? error
      : error?.message ?? "An unexpected error occurred while loading data.";
  const status = error instanceof ApiError && error.status > 0 ? error.status : null;

  return (
    <div
      role="alert"
      className={cx(
        "relative flex flex-col items-start gap-3 overflow-hidden rounded-xl border border-red-200/80 bg-gradient-to-br from-red-50/90 via-white to-white p-4 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <span
        className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-red-400 to-orange-500"
        aria-hidden="true"
      />
      <div className="flex gap-3">
        <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-red-100 text-red-600">
          <AlertCircleIcon className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-semibold text-red-900">{title}</p>
          <p className="mt-0.5 text-sm leading-relaxed text-red-800">{message}</p>
          {status !== null && (
            <p className="mt-1 text-xs text-red-700">HTTP status {status}</p>
          )}
        </div>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
