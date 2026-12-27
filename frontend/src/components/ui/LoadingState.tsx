import { cx } from "../../lib/cx";

interface LoadingStateProps {
  label?: string;
  rows?: number;
  className?: string;
}

export function LoadingState({
  label = "Loading data",
  rows = 3,
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cx("space-y-3", className)}
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="skeleton-shimmer h-10 rounded-xl"
          style={{ opacity: Math.max(0.45, 1 - index * 0.09) }}
        />
      ))}
    </div>
  );
}
