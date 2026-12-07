"use client";

import { useCallback, useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

/**
 * A right-hand drawer that behaves like a modal dialog.
 *
 * The accessibility here is the substance, not decoration: without a focus
 * trap a keyboard user tabs straight out of an open dialog into the page
 * behind it, and without focus restoration they are dumped at the top of the
 * document when it closes. Both are the usual omissions, so both are handled.
 */
export function Drawer({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  // Where focus was before the drawer opened, so it can be put back.
  const returnTo = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descId = useId();

  const focusables = useCallback((): HTMLElement[] => {
    const root = panelRef.current;
    if (!root) return [];
    return Array.from(
      root.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null || el === document.activeElement);
  }, []);

  useEffect(() => {
    if (!open) return;

    returnTo.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    // Move focus into the panel. The panel itself is focusable as a fallback
    // for a drawer whose first element is not yet mounted.
    const first = focusables()[0] ?? panelRef.current;
    first?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;

      const items = focusables();
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (!firstItem || !lastItem) return;

      // Wrap at both ends, so Tab never escapes the dialog.
      if (e.shiftKey && document.activeElement === firstItem) {
        e.preventDefault();
        lastItem.focus();
      } else if (!e.shiftKey && document.activeElement === lastItem) {
        e.preventDefault();
        firstItem.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown, true);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.body.style.overflow = prevOverflow;
      returnTo.current?.focus();
    };
  }, [open, onClose, focusables]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/*
        The backdrop closes on click but is aria-hidden and not focusable:
        Escape and the close button are the accessible routes out, and a
        focusable backdrop would just be a trap stop that announces nothing.
      */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        aria-hidden="true"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className="relative flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-nua-border bg-nua-surface shadow-2xl animate-fade-up"
      >
        <div className="flex items-start justify-between gap-4 border-b border-nua-border p-5">
          <div>
            <h2 id={titleId} className="font-display text-lg font-bold text-nua-text">
              {title}
            </h2>
            {description ? (
              <p id={descId} className="mt-1 text-sm text-nua-muted">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg border border-nua-border p-1.5 text-nua-muted transition-colors hover:border-nua-borderStrong hover:text-nua-text"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
