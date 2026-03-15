"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LogOut, Settings, UserCircle2, X } from "lucide-react";
import { signOutAction } from "@/lib/auth/actions";
import { cn } from "@/lib/utils";

type SidebarProps = {
  userName: string;
  userEmail: string;
  className?: string;
  onNavigate?: () => void;
  id?: string;
  role?: "dialog";
  ariaModal?: boolean;
};

const navigationItems = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/dashboard/profiles", label: "Profiles", icon: UserCircle2 },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function Sidebar({ userName, userEmail, className, onNavigate, id, role, ariaModal }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      id={id}
      role={role}
      aria-modal={ariaModal}
      className={cn("flex w-full max-w-64 flex-col border-r border-slate-200 bg-white", className)}
    >
      <div className="border-b border-slate-200 px-4 py-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">Dot-Trail</p>
            <p className="mt-1 text-xs text-slate-500">Creator dashboard</p>
          </div>

          <button
            type="button"
            onClick={() => {
              onNavigate?.();
            }}
            aria-label="Close navigation menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-slate-300 text-slate-700 hover:bg-slate-100 md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => {
                onNavigate?.();
              }}
              className={cn(
                "flex min-h-11 items-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-4">
        <p className="text-sm font-medium text-slate-900">{userName}</p>
        <p className="truncate text-xs text-slate-500">{userEmail}</p>

        <form action={signOutAction} className="mt-3">
          <button
            type="submit"
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
