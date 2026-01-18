import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

type Tone = "success" | "danger" | "warning" | "neutral";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description?: React.ReactNode;
  confirmText?: string;
  tone?: Tone;
  icon?: React.ReactNode;
  onConfirm: (() => void) | null;
  onClose: () => void;
}

const toneStyles: Record<Tone, { ring: string; btn: string; badge: string }> = {
  success: {
    ring: "ring-emerald-500/15",
    btn: "bg-emerald-600 hover:bg-emerald-700 text-white",
    badge:
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
  },
  danger: {
    ring: "ring-rose-500/15",
    btn: "bg-rose-600 hover:bg-rose-700 text-white",
    badge:
      "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20",
  },
  warning: {
    ring: "ring-amber-500/15",
    btn: "bg-amber-600 hover:bg-amber-700 text-white",
    badge:
      "bg-amber-500/10 text-amber-800 dark:text-amber-200 border-amber-500/20",
  },
  neutral: {
    ring: "ring-cyan-500/15",
    btn: "bg-cyan-600 hover:bg-cyan-700 text-white",
    badge:
      "bg-cyan-500/10 text-cyan-800 dark:text-cyan-200 border-cyan-500/20",
  },
};

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  description,
  confirmText = "Tasdiqlash",
  tone = "neutral",
  icon,
  onConfirm,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  // Body scroll lock
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  const t = toneStyles[tone];

  const modalUI = (
    <div className="fixed inset-0 z-[99999]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Center */}
      <div className="relative h-full w-full overflow-y-auto">
        <div className="min-h-full px-4 py-10 flex items-center justify-center">
          <div
            className={`w-full max-w-xl rounded-2xl border border-gray-200/70 dark:border-gray-700/70 bg-white/90 dark:bg-gray-900/85 shadow-2xl ring-1 ${t.ring}`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 px-5 pt-5">
              <div className="flex items-start gap-3 min-w-0">
                {icon ? (
                  <div
                    className={`mt-0.5 shrink-0 inline-flex items-center justify-center rounded-xl border px-3 py-2 ${t.badge}`}
                  >
                    {icon}
                  </div>
                ) : null}

                <div className="min-w-0">
                  <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 dark:text-white leading-tight">
                    {title}
                  </h3>
                  {tone !== "neutral" && (
                    <span
                      className={`mt-2 inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${t.badge}`}
                    >
                      {tone === "success"
                        ? "Muvaffaqiyat"
                        : tone === "danger"
                        ? "Diqqat"
                        : tone === "warning"
                        ? "Ogohlantirish"
                        : "Tasdiqlash"}
                    </span>
                  )}
                </div>
              </div>

              <button
                onClick={onClose}
                className="shrink-0 p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                aria-label="Close modal"
                title="Yopish"
              >
                <X className="text-gray-600 dark:text-gray-300" size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="px-5 pt-3 pb-4">
              <div className="text-sm sm:text-[15px] text-gray-700 dark:text-gray-200 leading-relaxed">
                {description ?? "Davom etishni xohlaysizmi?"}
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 pb-5 pt-2 border-t border-gray-200/70 dark:border-gray-700/70 flex items-center justify-end gap-2">
              <button
                onClick={onClose}
                className="h-10 px-4 rounded-xl border border-gray-200/80 dark:border-gray-700/80 bg-white/80 dark:bg-gray-800/70 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-100 font-semibold text-sm transition-all"
              >
                Bekor qilish
              </button>

              {onConfirm ? (
                <button
                  onClick={onConfirm}
                  className={`h-10 px-4 rounded-xl font-semibold text-sm transition-all shadow-sm hover:shadow ${t.btn}`}
                >
                  {confirmText}
                </button>
              ) : (
                <button
                  onClick={onClose}
                  className={`h-10 px-4 rounded-xl font-semibold text-sm transition-all shadow-sm hover:shadow ${t.btn}`}
                >
                  Yopish
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // ✅ ENG MUHIM: modalni bodyga chiqaramiz (portal)
  return createPortal(modalUI, document.body);
};
