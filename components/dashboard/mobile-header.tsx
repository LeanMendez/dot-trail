"use client";

import { type RefObject } from "react";
import { Menu, X } from "lucide-react";

type MobileHeaderProps = {
  isOpen: boolean;
  onToggle: () => void;
  userName: string;
  controlsId: string;
  buttonRef?: RefObject<HTMLButtonElement | null>;
};

export function MobileHeader({ isOpen, onToggle, userName, controlsId, buttonRef }: MobileHeaderProps) {
  const initial = userName.trim().slice(0, 1).toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:hidden">
      <button
        type="button"
        ref={buttonRef}
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={controlsId}
        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-slate-300 text-slate-700 hover:bg-slate-100"
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      <p className="text-sm font-semibold text-slate-900">Dot-Trail</p>

      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700">
        {initial}
      </span>
    </header>
  );
}
