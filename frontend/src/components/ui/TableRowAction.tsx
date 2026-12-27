import type { ReactNode } from "react";

import { ArrowRightIcon } from "./icons";

interface TableRowActionProps {
  ariaLabel: string;
  onClick: () => void;
  children?: ReactNode;
}

/**
 * Compact "View" affordance for interactive register rows. It stops the click
 * from bubbling so the same row handler does not fire twice.
 */
export function TableRowAction({
  ariaLabel,
  onClick,
  children = "View",
}: TableRowActionProps) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      className="group/action inline-flex items-center gap-1 rounded-full border border-accent-200/80 bg-accent-50/80 px-2.5 py-1 text-[11px] font-semibold text-accent-800 shadow-sm transition-all duration-200 hover:border-accent-300 hover:bg-accent-100 hover:shadow-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2"
    >
      {children}
      <ArrowRightIcon className="h-3 w-3 transition-transform duration-200 group-hover/action:translate-x-0.5" />
    </button>
  );
}
