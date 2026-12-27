import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";

import { LoadingState } from "./components/ui/LoadingState";
import { NotFoundPage } from "./pages/NotFoundPage";

// Pages load on demand so the first visit does not download every register
// and the chart library.
const DashboardPage = lazy(() =>
  import("./pages/dashboard/DashboardPage").then((module) => ({
    default: module.DashboardPage,
  })),
);
const AuditsPage = lazy(() =>
  import("./pages/audits/AuditsPage").then((module) => ({
    default: module.AuditsPage,
  })),
);
const FindingsPage = lazy(() =>
  import("./pages/findings/FindingsPage").then((module) => ({
    default: module.FindingsPage,
  })),
);
const ActionPlansPage = lazy(() =>
  import("./pages/actions/ActionPlansPage").then((module) => ({
    default: module.ActionPlansPage,
  })),
);
const ControlsPage = lazy(() =>
  import("./pages/controls/ControlsPage").then((module) => ({
    default: module.ControlsPage,
  })),
);
const RecurringFindingsPage = lazy(() =>
  import("./pages/recurring/RecurringFindingsPage").then((module) => ({
    default: module.RecurringFindingsPage,
  })),
);
const AnomaliesPage = lazy(() =>
  import("./pages/anomalies/AnomaliesPage").then((module) => ({
    default: module.AnomaliesPage,
  })),
);

export function AppRoutes() {
  return (
    <Suspense fallback={<LoadingState label="Loading page" rows={6} />}>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/audits" element={<AuditsPage />} />
        <Route path="/findings" element={<FindingsPage />} />
        <Route path="/actions" element={<ActionPlansPage />} />
        <Route path="/controls" element={<ControlsPage />} />
        <Route path="/recurring" element={<RecurringFindingsPage />} />
        <Route path="/anomalies" element={<AnomaliesPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
