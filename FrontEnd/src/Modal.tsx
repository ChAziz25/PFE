import { useEffect } from "react";
import { createPortal } from "react-dom";

export default function Modal({
  open,
  onClose,
  title,
  children,
  maxWidth = "max-w-sm",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/50"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full ${maxWidth} bg-(--color-bg-card) border border-(--color-border-strong) rounded-2xl p-7 flex flex-col gap-4 max-h-[85vh] overflow-y-auto`}
      >
        <div className="flex items-center justify-between">
          <p className="font-mono text-[10px] text-(--color-text-muted) uppercase tracking-widest m-0">
            {title}
          </p>
          <button
            onClick={onClose}
            aria-label="Close"
            className="font-mono text-[11px] text-(--color-text-muted) hover:text-(--color-text-main) transition"
          >
            ✕
          </button>
        </div>
        <div className="h-px bg-(--color-border) -mx-7" />
        {children}
      </div>
    </div>,
    document.body,
  );
}
