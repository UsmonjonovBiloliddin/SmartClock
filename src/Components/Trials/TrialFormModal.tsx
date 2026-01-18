// src/Components/Trials/TrialFormModal.tsx
import React, { useEffect, useMemo, useState } from "react";
import { useTrialStore } from "../../store/trial.store";
import type { Trial } from "../../Types/trial";
import {
  X,
  Calendar,
  MessageSquare,
  FileText,
  Save,
  UserPlus,
  AlertCircle,
  Check,
  Loader2,
} from "lucide-react";

interface Props {
  onClose: () => void;
  existing?: Trial;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const toISODate = (d: Date) => d.toISOString().split("T")[0];
const parseISODateLocalStart = (iso: string) => new Date(`${iso}T00:00:00`);

const diffDaysInclusive = (startISO: string, endISO: string) => {
  const start = parseISODateLocalStart(startISO).getTime();
  const end = parseISODateLocalStart(endISO).getTime();
  const days = Math.floor((end - start) / MS_PER_DAY) + 1;
  return Math.max(1, days);
};

const addDaysISO = (iso: string, days: number) => {
  const d = parseISODateLocalStart(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
};

export const TrialFormModal: React.FC<Props> = ({ onClose, existing }) => {
  const { addTrial, updateTrial } = useTrialStore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isOpen, setIsOpen] = useState(false);

  const todayISO = useMemo(() => toISODate(new Date()), []);

  const initialStart = existing?.startDate || todayISO;
  const initialEnd =
    existing?.endDate ||
    addDaysISO(initialStart, Math.max(1, existing?.totalDays ?? 14) - 1);

  const [formData, setFormData] = useState({
    firstName: existing?.firstName || "",
    lastName: existing?.lastName || "",
    telegram: existing?.telegram || "",
    description: existing?.description || "",
    startDate: initialStart,
    endDate: initialEnd,
    status: (existing?.status || "active") as Trial["status"],
  });

  // UI preview: nech kun (kun*24 soat)
  const previewTotalDays = useMemo(() => {
    if (!formData.startDate || !formData.endDate) return 1;
    if (formData.endDate < formData.startDate) return 1;
    return diffDaysInclusive(formData.startDate, formData.endDate);
  }, [formData.startDate, formData.endDate]);

  const statusOptions = [
    {
      value: "active" as const,
      label: "Faol",
      selected:
        "bg-green-500/10 border-green-500 text-green-600 dark:text-green-400",
      normal:
        "border-gray-300/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-gray-100/50 dark:hover:bg-gray-800/50",
    },
    {
      value: "completed" as const,
      label: "Bajarilgan",
      selected:
        "bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400",
      normal:
        "border-gray-300/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-gray-100/50 dark:hover:bg-gray-800/50",
    },
    {
      value: "failed" as const,
      label: "Bajarilmagan",
      selected: "bg-red-500/10 border-red-500 text-red-600 dark:text-red-400",
      normal:
        "border-gray-300/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-gray-100/50 dark:hover:bg-gray-800/50",
    },
    {
      value: "paused" as const,
      label: "To'xtatilgan",
      selected:
        "bg-purple-500/10 border-purple-500 text-purple-600 dark:text-purple-400",
      normal:
        "border-gray-300/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-gray-100/50 dark:hover:bg-gray-800/50",
    },
  ];

  useEffect(() => setIsOpen(true), []);

  // start/end noto‘g‘ri bo‘lsa tuzatish
  useEffect(() => {
    const { startDate, endDate } = formData;
    if (!startDate || !endDate) return;
    if (endDate < startDate) {
      setFormData((p) => ({ ...p, endDate: p.startDate }));
    }
  }, [formData.startDate, formData.endDate]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) newErrors.firstName = "Ism majburiy";
    if (!formData.lastName.trim()) newErrors.lastName = "Familiya majburiy";
    if (!formData.startDate) newErrors.startDate = "Boshlanish sanasi majburiy";
    if (!formData.endDate) newErrors.endDate = "Tugash sanasi majburiy";

    if (formData.endDate < formData.startDate) {
      newErrors.endDate = "Tugash sanasi boshlanishdan oldin bo‘lolmaydi";
    }

    if (previewTotalDays > 365) newErrors.endDate = "365 kundan oshmasin";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field: keyof typeof formData, value: any) => {
    setFormData((prev) => {
      if (field === "startDate") {
        const nextStart = value as string;
        const nextEnd = prev.endDate < nextStart ? nextStart : prev.endDate;
        return { ...prev, startDate: nextStart, endDate: nextEnd };
      }
      if (field === "endDate") {
        const nextEnd = value as string;
        const safeEnd = nextEnd < prev.startDate ? prev.startDate : nextEnd;
        return { ...prev, endDate: safeEnd };
      }
      return { ...prev, [field]: value };
    });

    if (errors[field]) setErrors((p) => ({ ...p, [field]: "" }));
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      // ✅ Store normalize qiladi (endDate borligi uchun totalDaysni aniq hisoblaydi)
      const payload: Trial = {
        id: existing?.id || crypto.randomUUID(),
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        telegram: formData.telegram.trim(),
        description: formData.description.trim(),
        startDate: formData.startDate,
        endDate: formData.endDate,
        totalDays: previewTotalDays, // store baribir to‘g‘rilaydi
        status: formData.status,
      };

      if (existing) updateTrial(payload);
      else addTrial(payload);

      await new Promise((r) => setTimeout(r, 150));
      handleClose();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setTimeout(() => onClose(), 200);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") handleClose();
    if (e.key === "Enter" && e.ctrlKey) handleSubmit();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      {/* Overlay */}
      <div
        className={`absolute inset-0 bg-black/50 backdrop-blur-md transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
        onClick={handleClose}
      />

      {/* Modal */}
      <div
        className={`relative bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg rounded-xl shadow-2xl w-full max-w-sm transform transition-all duration-300 ${
          isOpen ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
      >
        <div className="absolute inset-0 rounded-xl border border-white/20 dark:border-gray-700/30 pointer-events-none" />

        {/* Header */}
        <div className="p-4 border-b border-gray-200/50 dark:border-gray-800/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className={`p-1.5 rounded-lg ${
                  existing ? "bg-blue-500" : "bg-green-500"
                } shadow-sm`}
              >
                {existing ? (
                  <Save size={16} className="text-white" />
                ) : (
                  <UserPlus size={16} className="text-white" />
                )}
              </div>

              <div className="flex flex-col">
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                  {existing ? "Sinovni tahrirlash" : "Yangi sinov"}
                </h3>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Muddat: <b>{previewTotalDays}</b> kun ({previewTotalDays * 24}{" "}
                  soat)
                </span>
              </div>
            </div>

            <button
              onClick={handleClose}
              className="p-1.5 hover:bg-gray-100/50 dark:hover:bg-gray-800/50 rounded-lg transition-colors backdrop-blur-sm"
            >
              <X size={16} className="text-gray-500 dark:text-gray-400" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 space-y-3 max-h-[60vh] overflow-y-auto">
          {/* Name */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block">
                Ism *
              </label>
              <input
                placeholder="Ism kiriting"
                className={`w-full px-3 py-2.5 text-sm rounded-lg border backdrop-blur-sm ${
                  errors.firstName
                    ? "border-red-300/80 dark:border-red-700/80 bg-red-50/30 dark:bg-red-900/10"
                    : "border-gray-300/80 dark:border-gray-700/80 bg-white/50 dark:bg-gray-800/50"
                } text-gray-900 dark:text-white
                focus:outline-none focus:ring-2 focus:ring-green-500/30
                focus:border-green-500 transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500`}
                value={formData.firstName}
                onChange={(e) => handleChange("firstName", e.target.value)}
              />
              {errors.firstName && (
                <div className="flex items-center gap-1.5 mt-1.5 text-xs text-red-500 dark:text-red-400">
                  <AlertCircle size={10} />
                  {errors.firstName}
                </div>
              )}
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block">
                Familiya *
              </label>
              <input
                placeholder="Familiya kiriting"
                className={`w-full px-3 py-2.5 text-sm rounded-lg border backdrop-blur-sm ${
                  errors.lastName
                    ? "border-red-300/80 dark:border-red-700/80 bg-red-50/30 dark:bg-red-900/10"
                    : "border-gray-300/80 dark:border-gray-700/80 bg-white/50 dark:bg-gray-800/50"
                } text-gray-900 dark:text-white
                focus:outline-none focus:ring-2 focus:ring-green-500/30
                focus:border-green-500 transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500`}
                value={formData.lastName}
                onChange={(e) => handleChange("lastName", e.target.value)}
              />
              {errors.lastName && (
                <div className="flex items-center gap-1.5 mt-1.5 text-xs text-red-500 dark:text-red-400">
                  <AlertCircle size={10} />
                  {errors.lastName}
                </div>
              )}
            </div>
          </div>

          {/* Telegram */}
          <div>
            <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block">
              <MessageSquare size={12} className="inline mr-1.5" />
              Telegram
            </label>
            <input
              placeholder="@username"
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-300/80 dark:border-gray-700/80
              bg-white/50 dark:bg-gray-800/50 text-gray-900 dark:text-white backdrop-blur-sm
              focus:outline-none focus:ring-2 focus:ring-green-500/30
              focus:border-green-500 transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500"
              value={formData.telegram}
              onChange={(e) => handleChange("telegram", e.target.value)}
            />
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block">
                <Calendar size={12} className="inline mr-1.5" />
                Boshlanish *
              </label>
              <input
                type="date"
                className={`w-full px-3 py-2.5 text-sm rounded-lg border backdrop-blur-sm ${
                  errors.startDate
                    ? "border-red-300/80 dark:border-red-700/80 bg-red-50/30 dark:bg-red-900/10"
                    : "border-gray-300/80 dark:border-gray-700/80 bg-white/50 dark:bg-gray-800/50"
                } text-gray-900 dark:text-white
                focus:outline-none focus:ring-2 focus:ring-green-500/30
                focus:border-green-500 transition-all`}
                value={formData.startDate}
                onChange={(e) => handleChange("startDate", e.target.value)}
              />
              {errors.startDate && (
                <div className="flex items-center gap-1.5 mt-1.5 text-xs text-red-500 dark:text-red-400">
                  <AlertCircle size={10} />
                  {errors.startDate}
                </div>
              )}
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block">
                <Calendar size={12} className="inline mr-1.5" />
                Tugash *
              </label>
              <input
                type="date"
                className={`w-full px-3 py-2.5 text-sm rounded-lg border backdrop-blur-sm ${
                  errors.endDate
                    ? "border-red-300/80 dark:border-red-700/80 bg-red-50/30 dark:bg-red-900/10"
                    : "border-gray-300/80 dark:border-gray-700/80 bg-white/50 dark:bg-gray-800/50"
                } text-gray-900 dark:text-white
                focus:outline-none focus:ring-2 focus:ring-green-500/30
                focus:border-green-500 transition-all`}
                value={formData.endDate}
                onChange={(e) => handleChange("endDate", e.target.value)}
              />
              {errors.endDate && (
                <div className="flex items-center gap-1.5 mt-1.5 text-xs text-red-500 dark:text-red-400">
                  <AlertCircle size={10} />
                  {errors.endDate}
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block">
              <FileText size={12} className="inline mr-1.5" />
              Tavsif
            </label>
            <textarea
              placeholder="Izoh yoki ish tavsifi..."
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-300/80 dark:border-gray-700/80
              bg-white/50 dark:bg-gray-800/50 text-gray-900 dark:text-white backdrop-blur-sm
              focus:outline-none focus:ring-2 focus:ring-green-500/30
              focus:border-green-500 transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500 resize-none"
              rows={2}
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
            />
          </div>

          {/* ✅ Status (qaytardim) */}
          <div>
            <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block">
              Holat
            </label>
            <div className="grid grid-cols-4 gap-2">
              {statusOptions.map((opt) => {
                const selected = formData.status === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleChange("status", opt.value)}
                    className={`px-2 py-2 text-xs rounded-lg border backdrop-blur-sm transition-all ${
                      selected ? `${opt.selected} shadow-sm` : opt.normal
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200/50 dark:border-gray-800/50">
          <div className="flex items-center justify-end gap-3">
            <button
              onClick={handleClose}
              className="px-4 py-2 text-sm rounded-lg border border-gray-300/80 dark:border-gray-700/80
              text-gray-700 dark:text-gray-300 hover:bg-gray-100/50 dark:hover:bg-gray-800/50
              transition-colors backdrop-blur-sm font-medium"
            >
              Bekor qilish
            </button>

            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600
              text-white font-medium transition-all shadow-lg hover:shadow-green-500/20
              disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 backdrop-blur-sm"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  {existing ? "Saqlanmoqda..." : "Qo'shilmoqda..."}
                </>
              ) : (
                <>
                  {existing ? "Saqlash" : "Qo'shish"}
                  <Check size={14} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
