"use client";

import { useEffect, useId, useState } from "react";
import { cn } from "@/lib/utils";

type ConfirmDialogProps = {
  triggerLabel: string;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "default";
  formId: string;
  className?: string;
  disabled?: boolean;
};

export function ConfirmDialog({
  triggerLabel,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "default",
  formId,
  className,
  disabled = false,
}: ConfirmDialogProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const titleId = useId();
  const descriptionId = useId();

  function openDialog() {
    setMounted(true);
    requestAnimationFrame(() => {
      setOpen(true);
    });
  }

  function closeDialog() {
    setOpen(false);

    window.setTimeout(() => {
      setMounted(false);
    }, 180);
  }

  useEffect(() => {
    if (!mounted) {
      return;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeDialog();
      }
    }

    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";

    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
    };
  }, [mounted]);

  function confirm() {
    const form = document.getElementById(formId);

    if (form instanceof HTMLFormElement) {
      form.requestSubmit();
    }

    closeDialog();
  }

  return (
    <>
      <button type="button" onClick={openDialog} className={className} disabled={disabled}>
        {triggerLabel}
      </button>

      {mounted ? (
        <div
          className={cn(
            "fixed inset-0 z-50 grid place-items-center p-4 backdrop-blur-[6px] transition-opacity duration-200",
            open ? "bg-slate-900/35 opacity-100" : "bg-slate-900/0 opacity-0",
          )}
          onClick={closeDialog}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            className={cn(
              "w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl transition duration-200",
              open ? "translate-y-0 scale-100 opacity-100" : "translate-y-2 scale-95 opacity-0",
            )}
            onClick={(event) => event.stopPropagation()}
          >
            <h3 id={titleId} className="text-base font-semibold text-slate-900">
              {title}
            </h3>
            <p id={descriptionId} className="mt-2 text-sm text-slate-600">
              {description}
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeDialog}
                className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={confirm}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium text-white",
                  variant === "danger" ? "bg-rose-600 hover:bg-rose-700" : "bg-blue-600 hover:bg-blue-700",
                )}
              >
                {confirmLabel}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
