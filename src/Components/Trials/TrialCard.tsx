import React, { useEffect, useState } from "react";
import { differenceInSeconds, parseISO } from "date-fns";
import { useTrialStore } from "../../store/trial.store";
import {
  Check,
  X,
  Trash2,
  User,
  Clock,
  MessageSquare,
  AlertCircle,
} from "lucide-react";
import type { Trial } from "../../Types/trial";

interface Props {
  trial: Trial;
}

export const TrialCard: React.FC<Props> = ({ trial }) => {
  const { updateTrial, deleteTrial } = useTrialStore();
  const [qolganVaqt, setQolganVaqt] = useState<number>(
    trial.totalDays * 24 * 3600 -
      differenceInSeconds(new Date(), parseISO(trial.startDate))
  );
  const [muddatiOtdi, setMuddatiOtdi] = useState(false);

  // Modal holatlari
  const [showDoneModal, setShowDoneModal] = useState(false);
  const [showFailedModal, setShowFailedModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    const updateRemaining = () => {
      if (trial.status === "active") {
        const sekundQoldi =
          trial.totalDays * 24 * 3600 -
          differenceInSeconds(new Date(), parseISO(trial.startDate));
        const yangiQolgan = sekundQoldi > 0 ? sekundQoldi : 0;
        setQolganVaqt(yangiQolgan);
        setMuddatiOtdi(yangiQolgan <= 0);
      }
    };

    updateRemaining();
    let interval: number | null = null;
    if (trial.status === "active") {
      interval = window.setInterval(updateRemaining, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [trial.status, trial.startDate, trial.totalDays]);

  const formatTime = (seconds: number) => {
    if (seconds <= 0) return "00:00:00";
    const soat = Math.floor(seconds / 3600);
    const daqiqa = Math.floor((seconds % 3600) / 60);
    const sekund = seconds % 60;
    return `${soat.toString().padStart(2, "0")}:${daqiqa
      .toString()
      .padStart(2, "0")}:${sekund.toString().padStart(2, "0")}`;
  };

  const getStatusConfig = () => {
    const configs = {
      active: {
        color: "text-emerald-600 dark:text-emerald-400",
        bg: "bg-emerald-100 dark:bg-emerald-500/15",
        border: "border-emerald-200 dark:border-emerald-500/30",
        label: "Faol",
      },
      completed: {
        color: "text-blue-600 dark:text-blue-400",
        bg: "bg-blue-100 dark:bg-blue-500/15",
        border: "border-blue-200 dark:border-blue-500/30",
        label: "Yakunlangan",
      },
      failed: {
        color: "text-rose-600 dark:text-rose-400",
        bg: "bg-rose-100 dark:bg-rose-500/15",
        border: "border-rose-200 dark:border-rose-500/30",
        label: "Muvaffaqiyatsiz",
      },
      paused: {
        color: "text-amber-600 dark:text-amber-400",
        bg: "bg-amber-100 dark:bg-amber-500/15",
        border: "border-amber-200 dark:border-amber-500/30",
        label: "To'xtatilgan",
      },
    };
    return configs[trial.status] || configs.active;
  };

  const status = getStatusConfig();

  // Handler funksiyalari
  const handleDone = () => {
    updateTrial({ ...trial, status: "completed" });
    setShowDoneModal(false);
  };

  const handleFailed = () => {
    updateTrial({ ...trial, status: "failed" });
    setShowFailedModal(false);
  };

  const handleDelete = () => {
    deleteTrial(trial.id);
    setShowDeleteModal(false);
  };

  return (
    <>
      {/* Asosiy Karta - Aniq 280px kenglik */}
      <div className="w-[280px] bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border border-gray-200 dark:border-gray-700/50 rounded-xl overflow-hidden shadow-lg hover:shadow-xl hover:border-gray-300 dark:hover:border-gray-600/50 transition-all duration-300 group">
        {/* Vaqt bilan yuqori qism */}
        <div
          className={`px-3 py-2.5 flex items-center justify-between ${
            muddatiOtdi
              ? "bg-gradient-to-r from-rose-100 to-transparent dark:from-rose-900/20"
              : qolganVaqt < 3600
              ? "bg-gradient-to-r from-amber-100 to-transparent dark:from-amber-900/20"
              : "bg-gradient-to-r from-emerald-100 to-transparent dark:from-emerald-900/20"
          }`}
        >
          <div className="flex items-center gap-2">
            <Clock
              size={14}
              className={
                muddatiOtdi
                  ? "text-rose-600 dark:text-rose-400"
                  : qolganVaqt < 3600
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-emerald-600 dark:text-emerald-400"
              }
            />
            <div
              className={`font-mono text-sm font-bold ${
                muddatiOtdi
                  ? "text-rose-600 dark:text-rose-400"
                  : qolganVaqt < 3600
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-gray-800 dark:text-white"
              }`}
            >
              {formatTime(qolganVaqt)}
            </div>
          </div>
          <div
            className={`px-2 py-1 text-xs rounded-full border ${status.bg} ${status.border}`}
          >
            <span className={status.color}>{status.label}</span>
          </div>
        </div>

        {/* Foydalanuvchi ma'lumotlari */}
        <div className="px-3 py-3 border-b border-gray-100 dark:border-gray-700/50">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="p-1.5 bg-gray-100 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700/50">
              <User size={16} className="text-gray-700 dark:text-gray-300" />
            </div>
            <div className="min-w-0">
              <h2 className="font-semibold text-gray-900 dark:text-white truncate">
                {trial.firstName} {trial.lastName}
              </h2>
              <div className="flex items-center gap-1">
                {trial.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {trial.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Amallar tugmalari */}
        <div className="px-3 py-2.5 bg-gray-50/50 dark:bg-gray-900/30">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowDoneModal(true)}
              className="flex-1 py-2 bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-500/30 rounded-lg transition-all flex items-center justify-center gap-1.5 group/btn"
            >
              <Check
                size={14}
                className="text-emerald-600 dark:text-emerald-400 group-hover/btn:text-emerald-700 dark:group-hover/btn:text-emerald-300"
              />
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                Bajarildi
              </span>
            </button>
            <button
              onClick={() => setShowFailedModal(true)}
              className="flex-1 py-2 bg-rose-100 hover:bg-rose-200 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 border border-rose-200 dark:border-rose-500/30 rounded-lg transition-all flex items-center justify-center gap-1.5 group/btn"
            >
              <X
                size={14}
                className="text-rose-600 dark:text-rose-400 group-hover/btn:text-rose-700 dark:group-hover/btn:text-rose-300"
              />
              <span className="text-xs font-medium text-rose-700 dark:text-rose-300">
                Bajarilmadi
              </span>
            </button>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="px-2.5 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-lg transition-all group/btn"
            >
              <Trash2
                size={14}
                className="text-gray-600 dark:text-gray-400 group-hover/btn:text-gray-700 dark:group-hover/btn:text-gray-300"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Bajarildi Modal */}
      {showDoneModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="w-[280px] bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-2xl">
            <div className="px-4 pt-4 pb-3">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-emerald-100 dark:bg-emerald-500/20 rounded-lg">
                  <Check size={18} className="text-emerald-600 dark:text-emerald-400" />
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white text-base">
                  Sinov Bajarildimi?
                </h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                <span className="text-gray-900 dark:text-white font-semibold">
                  {trial.firstName} {trial.lastName}
                </span>
                ning sinovini bajarilgan deb belgilaysizmi?
              </p>
            </div>
            <div className="px-4 py-3 bg-gray-50/50 dark:bg-gray-900/50 flex justify-end gap-2">
              <button
                onClick={() => setShowDoneModal(false)}
                className="px-3 py-1.5 text-sm bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-300 transition-colors"
              >
                Bekor qilish
              </button>
              <button
                onClick={handleDone}
                className="px-3 py-1.5 text-sm bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-700 rounded-lg text-white flex items-center gap-1.5 transition-colors"
              >
                <Check size={14} />
                Tasdiqlash
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bajarilmadi Modal */}
      {showFailedModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="w-[280px] bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-2xl">
            <div className="px-4 pt-4 pb-3">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-rose-100 dark:bg-rose-500/20 rounded-lg">
                  <X size={18} className="text-rose-600 dark:text-rose-400" />
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white text-base">
                  Sinov Muvaffaqiyatsizmi?
                </h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                <span className="text-gray-900 dark:text-white font-semibold">
                  {trial.firstName} {trial.lastName}
                </span>
                ning sinovini muvaffaqiyatsiz deb belgilaysizmi?
              </p>
            </div>
            <div className="px-4 py-3 bg-gray-50/50 dark:bg-gray-900/50 flex justify-end gap-2">
              <button
                onClick={() => setShowFailedModal(false)}
                className="px-3 py-1.5 text-sm bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-300 transition-colors"
              >
                Bekor qilish
              </button>
              <button
                onClick={handleFailed}
                className="px-3 py-1.5 text-sm bg-rose-500 hover:bg-rose-600 dark:bg-rose-600 dark:hover:bg-rose-700 rounded-lg text-white flex items-center gap-1.5 transition-colors"
              >
                <X size={14} />
                Tasdiqlash
              </button>
            </div>
          </div>
        </div>
      )}

      {/* O'chirish Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="w-[280px] bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-2xl">
            <div className="px-4 pt-4 pb-3">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-rose-100 dark:bg-rose-500/20 rounded-lg">
                  <Trash2 size={18} className="text-rose-600 dark:text-rose-400" />
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white text-base">
                  Sinovni O'chirish?
                </h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                <span className="text-gray-900 dark:text-white font-semibold">
                  {trial.firstName} {trial.lastName}
                </span>
                ning sinovini o'chirishni tasdiqlaysizmi?
              </p>
            </div>
            <div className="px-4 py-3 bg-gray-50/50 dark:bg-gray-900/50 flex justify-end gap-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-3 py-1.5 text-sm bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-300 transition-colors"
              >
                Bekor qilish
              </button>
              <button
                onClick={handleDelete}
                className="px-3 py-1.5 text-sm bg-rose-500 hover:bg-rose-600 dark:bg-rose-600 dark:hover:bg-rose-700 rounded-lg text-white flex items-center gap-1.5 transition-colors"
              >
                <Trash2 size={14} />
                O'chirish
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};