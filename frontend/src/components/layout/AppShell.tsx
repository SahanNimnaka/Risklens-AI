import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";

import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileNavigationOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileNavigationOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileNavigationOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileNavigationOpen]);

  return (
    <div className="relative min-h-screen">
      {/* Ambient colour wash behind the content. Fixed so panels scroll over it. */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-accent-400/10 blur-3xl" />
        <div className="absolute -left-48 top-1/3 h-[30rem] w-[30rem] rounded-full bg-indigo-400/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-[24rem] w-[38rem] -translate-x-1/2 rounded-full bg-teal-300/10 blur-3xl" />
      </div>

      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="hidden lg:fixed lg:inset-y-0 lg:z-40 lg:flex lg:w-[17rem]">
        <Sidebar />
      </div>

      {mobileNavigationOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            aria-hidden="true"
            onClick={() => setMobileNavigationOpen(false)}
          />
          <div
            id="mobile-navigation"
            className="absolute inset-y-0 left-0 w-[17rem] animate-fade-up shadow-2xl"
          >
            <Sidebar
              onNavigate={() => setMobileNavigationOpen(false)}
              onClose={() => setMobileNavigationOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="lg:pl-[17rem]">
        <Topbar
          navigationOpen={mobileNavigationOpen}
          onOpenNavigation={() => setMobileNavigationOpen(true)}
        />
        <main
          id="main-content"
          className="mx-auto w-full max-w-[1600px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9"
        >
          <div key={location.pathname} className="animate-fade-up">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
