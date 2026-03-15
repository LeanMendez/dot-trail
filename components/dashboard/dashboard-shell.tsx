"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { DrawerOverlay } from "@/components/dashboard/drawer-overlay";
import { MobileHeader } from "@/components/dashboard/mobile-header";
import { Sidebar } from "@/components/dashboard/sidebar";
import { cn } from "@/lib/utils";

type DashboardShellProps = {
  userName: string;
  userEmail: string;
  children: ReactNode;
};

const DRAWER_ID = "dashboard-navigation-drawer";

export function DashboardShell({ userName, userEmail, children }: DashboardShellProps) {
  const pathname = usePathname();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);

  function closeDrawer() {
    setIsDrawerOpen(false);
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setIsDrawerOpen(false);
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeDrawer();
      }
    }

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px)");

    function onMediaChange(event: MediaQueryListEvent) {
      if (event.matches) {
        closeDrawer();
      }
    }

    mediaQuery.addEventListener("change", onMediaChange);

    return () => {
      mediaQuery.removeEventListener("change", onMediaChange);
    };
  }, []);

  useEffect(() => {
    if (!isDrawerOpen) {
      return;
    }

    const buttonElement = toggleButtonRef.current;
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";

    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
      buttonElement?.focus();
    };
  }, [isDrawerOpen]);

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <MobileHeader
        isOpen={isDrawerOpen}
        controlsId={DRAWER_ID}
        userName={userName}
        buttonRef={toggleButtonRef}
        onToggle={() => {
          setIsDrawerOpen((value) => !value);
        }}
      />

      <DrawerOverlay isOpen={isDrawerOpen} onClose={closeDrawer} />

      <Sidebar
        id={DRAWER_ID}
        role={isDrawerOpen ? "dialog" : undefined}
        ariaModal={isDrawerOpen ? true : undefined}
        userName={userName}
        userEmail={userEmail}
        onNavigate={closeDrawer}
        className={cn(
          "fixed inset-y-0 left-0 z-40 h-screen w-64 max-w-64 transform transition-transform duration-200 motion-reduce:transition-none md:static md:z-auto md:translate-x-0",
          isDrawerOpen ? "translate-x-0" : "-translate-x-full",
        )}
      />

      <main className="flex-1 p-4 md:p-6">{children}</main>
    </div>
  );
}
