"use client";

import { cn } from "@/lib/utils";

type DrawerOverlayProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function DrawerOverlay({ isOpen, onClose }: DrawerOverlayProps) {
  return (
    <button
      type="button"
      aria-label="Close navigation menu"
      onClick={onClose}
      className={cn(
        "fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-[2px] transition-opacity duration-200 motion-reduce:transition-none md:hidden",
        isOpen ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    />
  );
}
