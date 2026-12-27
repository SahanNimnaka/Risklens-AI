import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { buttonClasses } from "../../../components/ui/Button";
import { ArrowRightIcon } from "../../../components/ui/icons";

export function PanelLink({
  to,
  children,
}: {
  to: string;
  children: ReactNode;
}) {
  return (
    <Link
      to={to}
      className={buttonClasses(
        "ghost",
        "sm",
        "group/link gap-1 text-accent-700 hover:bg-accent-50 hover:text-accent-800",
      )}
    >
      {children}
      <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5" />
    </Link>
  );
}
