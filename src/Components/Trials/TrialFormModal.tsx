import React, { useState, useEffect } from "react";
import { useTrialStore } from "../../store/trial.store";
import type { Trial } from "../../Types/trial";
import {
  X,
  User,
  Calendar,
  Clock,
  MessageSquare,
  FileText,
  Save,
  UserPlus,
  AlertCircle,
  Check,
  Loader2
} from "lucide-react";

interface Props {
  onClose: () => void;
  existing?: Trial;
}

export const TrialFormModal: React.FC<Props> = ({ onClose, existing }) => {
  const { addTrial, updateTrial } = useTrialStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    firstName: existing?.firstName || "",
    lastName: existing?.lastName || "",
    telegram: existing?.telegram || "",
    description: existing?.description || "",
    startDate: existing?.startDate || new Date().toISOString().split('T')[0],
    totalDays: existing?.totalDays || 14,
    status: existing?.status || "active" as Trial["status"]
  });

  const [isOpen, setIsOpen] = useState(false);
  const statusOptions = [
    { value: "active", label: "Faol", color: "text-green-500", bg: "bg-green-500/10" },
    { value: "completed", label: "Yakunlangan", color: "text-blue-500", bg: "bg-blue-500/10" },
    { value: "failed", label: "Bajarilmagan", color: "text-red-500", bg: "bg-red-500/10" },
    { value: "paused", label: "To'xtatilgan", color: "text-purple-500", bg: "bg-purple-500/10" }
  ];

  useEffect(() => {
    setIsOpen(true);
  }, []);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = "Ism majburiy";
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = "Familiya majburiy";
    }

    if (!formData.startDate) {
      newErrors.startDate = "Sana majburiy";
    }

    if (formData.totalDays < 1) {
      newErrors.totalDays = "Kamida 1 kun";
    }

    if (formData.totalDays > 365) {
      newErrors.totalDays = "365 kundan kam";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field: keyof typeof formData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const trial: Trial = {
        id: existing?.id || crypto.randomUUID(),
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        telegram: formData.telegram.trim(),
        description: formData.description.trim(),
        startDate: formData.startDate,
        totalDays: formData.totalDays,
        status: formData.status
      };

      if (existing) {
        updateTrial(trial);
      } else {
        addTrial(trial);
      }

      await new Promise(resolve => setTimeout(resolve, 300));
      handleClose();
    } catch (error) {
      console.error("Xatolik:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setTimeout(() => onClose(), 200);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') handleClose();
    if (e.key === 'Enter' && e.ctrlKey) handleSubmit();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      {/* Background overlay with more blur */}
      <div 
        className={`absolute inset-0 bg-black/50 backdrop-blur-md transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={handleClose}
      />

      {/* Modal */}
      <div 
        className={`relative bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg rounded-xl shadow-2xl w-full max-w-sm transform transition-all duration-300 ${
          isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
      >
        {/* Glass effect borders */}
        <div className="absolute inset-0 rounded-xl border border-white/20 dark:border-gray-700/30 pointer-events-none" />
        
        {/* Header */}
        <div className="p-4 border-b border-gray-200/50 dark:border-gray-800/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`p-1.5 rounded-lg ${existing ? 'bg-blue-500' : 'bg-green-500'} shadow-sm`}>
                {existing ? <Save size={16} className="text-white" /> : <UserPlus size={16} className="text-white" />}
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                {existing ? "Sinovni Tahrirlash" : "Yangi Sinov"}
              </h3>
            </div>
            <button
              onClick={handleClose}
              className="p-1.5 hover:bg-gray-100/50 dark:hover:bg-gray-800/50 rounded-lg transition-colors backdrop-blur-sm"
            >
              <X size={16} className="text-gray-500 dark:text-gray-400" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
          {/* Name Row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block">
                Ism *
              </label>
              <input
                className={`w-full px-3 py-2.5 text-sm rounded-lg border backdrop-blur-sm ${
                  errors.firstName 
                    ? 'border-red-300/80 dark:border-red-700/80 bg-red-50/30 dark:bg-red-900/10' 
                    : 'border-gray-300/80 dark:border-gray-700/80 bg-white/50 dark:bg-gray-800/50'
                } text-gray-900 dark:text-white 
                focus:outline-none focus:ring-2 focus:ring-green-500/30 dark:focus:ring-green-500/30 
                focus:border-green-500 transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500`}
                placeholder="Abdulloh"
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
                className={`w-full px-3 py-2.5 text-sm rounded-lg border backdrop-blur-sm ${
                  errors.lastName 
                    ? 'border-red-300/80 dark:border-red-700/80 bg-red-50/30 dark:bg-red-900/10' 
                    : 'border-gray-300/80 dark:border-gray-700/80 bg-white/50 dark:bg-gray-800/50'
                } text-gray-900 dark:text-white 
                focus:outline-none focus:ring-2 focus:ring-green-500/30 dark:focus:ring-green-500/30 
                focus:border-green-500 transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500`}
                placeholder="Karimov"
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
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-300/80 dark:border-gray-700/80 
              bg-white/50 dark:bg-gray-800/50 text-gray-900 dark:text-white backdrop-blur-sm
              focus:outline-none focus:ring-2 focus:ring-green-500/30 dark:focus:ring-green-500/30 
              focus:border-green-500 transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500"
              placeholder="@username"
              value={formData.telegram}
              onChange={(e) => handleChange("telegram", e.target.value)}
            />
          </div>

          {/* Date and Duration Row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block">
                <Calendar size={12} className="inline mr-1.5" />
                Sana *
              </label>
              <input
                type="date"
                className={`w-full px-3 py-2.5 text-sm rounded-lg border backdrop-blur-sm ${
                  errors.startDate 
                    ? 'border-red-300/80 dark:border-red-700/80 bg-red-50/30 dark:bg-red-900/10' 
                    : 'border-gray-300/80 dark:border-gray-700/80 bg-white/50 dark:bg-gray-800/50'
                } text-gray-900 dark:text-white 
                focus:outline-none focus:ring-2 focus:ring-green-500/30 dark:focus:ring-green-500/30 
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
                <Clock size={12} className="inline mr-1.5" />
                Kunlar *
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="365"
                  className={`w-full px-3 py-2.5 text-sm rounded-lg border backdrop-blur-sm ${
                    errors.totalDays 
                      ? 'border-red-300/80 dark:border-red-700/80 bg-red-50/30 dark:bg-red-900/10' 
                      : 'border-gray-300/80 dark:border-gray-700/80 bg-white/50 dark:bg-gray-800/50'
                  } text-gray-900 dark:text-white 
                  focus:outline-none focus:ring-2 focus:ring-green-500/30 dark:focus:ring-green-500/30 
                  focus:border-green-500 transition-all`}
                  value={formData.totalDays}
                  onChange={(e) => handleChange("totalDays", parseInt(e.target.value) || 0)}
                />
                <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-gray-500/80 dark:text-gray-400/80">
                  kun
                </span>
              </div>
              {errors.totalDays && (
                <div className="flex items-center gap-1.5 mt-1.5 text-xs text-red-500 dark:text-red-400">
                  <AlertCircle size={10} />
                  {errors.totalDays}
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
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-300/80 dark:border-gray-700/80 
              bg-white/50 dark:bg-gray-800/50 text-gray-900 dark:text-white backdrop-blur-sm
              focus:outline-none focus:ring-2 focus:ring-green-500/30 dark:focus:ring-green-500/30 
              focus:border-green-500 transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500 resize-none"
              placeholder="Izoh yoki ish tavsifi..."
              rows={2}
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
            />
          </div>

          {/* Status */}
          <div>
            <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block">
              Holat
            </label>
            <div className="grid grid-cols-4 gap-2">
              {statusOptions.map((option) => {
                const isSelected = formData.status === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleChange("status", option.value)}
                    className={`px-2 py-2 text-xs rounded-lg border backdrop-blur-sm transition-all ${
                      isSelected
                        ? `${option.bg} border-${option.color.split('text-')[1]} font-semibold ${option.color} shadow-sm`
                        : 'border-gray-300/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-gray-100/50 dark:hover:bg-gray-800/50'
                    }`}
                  >
                    {option.label}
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