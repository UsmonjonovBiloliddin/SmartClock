// src/Components/Trials/TrialCard.tsx
import React, { useEffect, useMemo, useState } from "react";
import { differenceInSeconds, parseISO, addDays } from "date-fns";
import { useTrialStore } from "../../store/trial.store";
import { Check, X, Trash2, User, Clock, Pause, Play } from "lucide-react";
import type { Trial } from "../../Types/trial";
import { ConfirmModal } from "./ConfirmModal";

interface Props {
  trial: Trial; // ✅ endDate optional bo‘lsa ham muammo yo‘q
}

type ActionType = "done" | "failed" | "delete" | "pause" | "resume";

const parseDateStartLocal = (dateISO: string) => parseISO(`${dateISO}T00:00:00`);

const statusLabel = (s: Trial["status"]) => {
  switch (s) {
    case "active":
      return "Faol";
    case "paused":
      return "To'xtatilgan";
    case "completed":
      return "Yakunlangan";
    case "failed":
      return "Muvaffaqiyatsiz";
    default:
      return "Faol";
  }
};

export const TrialCard: React.FC<Props> = ({ trial }) => {
  const { updateTrial, deleteTrial } = useTrialStore();

  // ✅ 3 kun => start + 3 day (exclusive), demak 72:00:00 dan sanaydi
  const endExclusive = useMemo(() => {
    const start = parseDateStartLocal(trial.startDate);
    return addDays(start, Math.max(1, trial.totalDays));
  }, [trial.startDate, trial.totalDays]);

  const calcRemaining = () => {
    const now = new Date();
    const sec = differenceInSeconds(endExclusive, now);
    return sec > 0 ? sec : 0;
  };

  const [qolganVaqt, setQolganVaqt] = useState<number>(() => calcRemaining());
  const [muddatiOtdi, setMuddatiOtdi] = useState(false);

  useEffect(() => {
    const sync = () => {
      const left = calcRemaining();
      setQolganVaqt(left);
      setMuddatiOtdi(left <= 0);
    };

    sync();
    if (trial.status !== "active") return;

    const interval = window.setInterval(sync, 1000);
    return () => window.clearInterval(interval);
  }, [trial.status, endExclusive]);

  // ✅ soatni umumiy ko‘rsatadi: 72:00:00
  const formatTime = (seconds: number) => {
    if (seconds <= 0) return "00:00:00";
    const totalHours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(totalHours).padStart(2, "0")}:${String(minutes).padStart(
      2,
      "0"
    )}:${String(secs).padStart(2, "0")}`;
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
  const isPaused = trial.status === "paused";
  const isTimeOver = qolganVaqt <= 0;

  const disabledLook = trial.status !== "active" ? "opacity-50 cursor-not-allowed" : "";

  // ===== MODAL =====
  const [modalOpen, setModalOpen] = useState(false);
  const [modalCfg, setModalCfg] = useState<{
    title: string;
    desc?: React.ReactNode;
    confirmText?: string;
    tone?: "success" | "danger" | "warning" | "neutral";
    icon?: React.ReactNode;
    onConfirm?: (() => void) | null;
  }>({ title: "", onConfirm: null });

  const openActionModal = (action: ActionType) => {
    const fullName = (
      <span className="text-gray-900 dark:text-white font-semibold">
        {trial.firstName} {trial.lastName}
      </span>
    );
    const current = statusLabel(trial.status);

    const open = (cfg: typeof modalCfg) => {
      setModalCfg(cfg);
      setModalOpen(true);
    };

    if (action === "delete") {
      open({
        title: "Sinovni o'chirish?",
        tone: "danger",
        icon: <Trash2 size={18} className="text-rose-600 dark:text-rose-400" />,
        desc: (
          <>
            {fullName} ning sinovini o‘chirishni tasdiqlaysizmi?
            {trial.status !== "active" && (
              <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Hozir holat: <b>{current}</b>
              </div>
            )}
          </>
        ),
        confirmText: "O'chirish",
        onConfirm: () => {
          deleteTrial(trial.id);
          setModalOpen(false);
        },
      });
      return;
    }

    if (action === "pause" || action === "resume") {
      if (isTimeOver) {
        open({
          title: "Vaqti tugagan",
          tone: "warning",
          icon: <Clock size={18} className="text-amber-600 dark:text-amber-400" />,
          desc: (
            <>
              {fullName} ning sinovi vaqti tugagan. Endi{" "}
              <b>{action === "pause" ? "to'xtatib" : "davom ettirib"}</b> bo‘lmaydi.
            </>
          ),
          onConfirm: null,
        });
        return;
      }

      if (trial.status === "completed" || trial.status === "failed") {
        open({
          title: "Bu amal mumkin emas",
          tone: "warning",
          icon: <X size={18} className="text-amber-600 dark:text-amber-400" />,
          desc: (
            <>
              {fullName} ning sinovi <b>{current}</b>. Bu holatda{" "}
              <b>{action === "pause" ? "to'xtatish" : "davom ettirish"}</b> ishlamaydi.
            </>
          ),
          onConfirm: null,
        });
        return;
      }

      const nextStatus = action === "pause" ? "paused" : "active";
      open({
        title: action === "pause" ? "Sinovni to'xtatasizmi?" : "Sinovni davom ettirasizmi?",
        tone: "warning",
        icon:
          action === "pause" ? (
            <Pause size={18} className="text-amber-600 dark:text-amber-400" />
          ) : (
            <Play size={18} className="text-amber-600 dark:text-amber-400" />
          ),
        desc: (
          <>
            {fullName} ning sinovini{" "}
            <b>{action === "pause" ? "to'xtatilgan" : "faol"}</b> holatiga o‘tkazasizmi?
          </>
        ),
        confirmText: "Tasdiqlash",
        onConfirm: () => {
          updateTrial({ ...trial, status: nextStatus }); // ✅ cast yo‘q
          setModalOpen(false);
        },
      });
      return;
    }

    const nextStatus = action === "done" ? "completed" : "failed";
    const nextLabel = action === "done" ? "Yakunlangan" : "Muvaffaqiyatsiz";

    open({
      title: action === "done" ? "Sinov bajarildimi?" : "Sinov bajarilmadimi?",
      tone: action === "done" ? "success" : "danger",
      icon:
        action === "done" ? (
          <Check size={18} className="text-emerald-600 dark:text-emerald-400" />
        ) : (
          <X size={18} className="text-rose-600 dark:text-rose-400" />
        ),
      desc: (
        <>
          {isTimeOver ? (
            <>
              {fullName} ning sinovi vaqti tugagan. Baribir <b>{nextLabel}</b> deb belgilaysizmi?
            </>
          ) : (
            <>
              {fullName} ning sinovini <b>{nextLabel}</b> deb belgilaysizmi?
            </>
          )}
        </>
      ),
      confirmText: "Tasdiqlash",
      onConfirm: () => {
        updateTrial({ ...trial, status: nextStatus }); // ✅ cast yo‘q
        setModalOpen(false);
      },
    });
  };

  return (
    <>
      <div className="w-[280px] bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border border-gray-200 dark:border-gray-700/50 rounded-xl overflow-hidden shadow-lg hover:shadow-xl hover:border-gray-300 dark:hover:border-gray-600/50 transition-all duration-300">
        <div
          className={`px-3 py-2 flex items-center justify-between ${
            isPaused
              ? "bg-gradient-to-r from-amber-100 to-transparent dark:from-amber-900/20"
              : muddatiOtdi
              ? "bg-gradient-to-r from-rose-100 to-transparent dark:from-rose-900/20"
              : qolganVaqt < 3600
              ? "bg-gradient-to-r from-amber-100 to-transparent dark:from-amber-900/20"
              : "bg-gradient-to-r from-emerald-100 to-transparent dark:from-emerald-900/20"
          }`}
        >
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-emerald-600 dark:text-emerald-400" />
            <div className="font-mono text-sm font-bold text-gray-800 dark:text-white">
              {formatTime(qolganVaqt)}
            </div>
          </div>

          <div className={`px-2 py-1 text-xs rounded-full border ${status.bg} ${status.border}`}>
            <span className={status.color}>{status.label}</span>
          </div>
        </div>

        <div className="px-3 py-2.5 border-b border-gray-100 dark:border-gray-700/50">
          <div className="flex items-center gap-2.5">
            <div className="shrink-0 p-1.5 bg-gray-100 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700/50">
              <User size={16} className="text-gray-700 dark:text-gray-300" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-semibold text-gray-900 dark:text-white">
                {trial.firstName} {trial.lastName}
              </h2>
              <p className="truncate text-sm leading-tight text-gray-600 dark:text-gray-300">
                {trial.description || "—"}
              </p>
            </div>
          </div>
        </div>

        <div className="px-3 py-2.5 bg-gray-50/50 dark:bg-gray-900/30 space-y-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => openActionModal("done")}
              className={`flex-1 py-2 bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-500/30 rounded-lg transition-all flex items-center justify-center gap-1.5 ${disabledLook}`}
            >
              <Check size={14} className="text-emerald-600 dark:text-emerald-400" />
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">Bajarildi</span>
            </button>

            <button
              onClick={() => openActionModal("failed")}
              className={`flex-1 py-2 bg-rose-100 hover:bg-rose-200 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 border border-rose-200 dark:border-rose-500/30 rounded-lg transition-all flex items-center justify-center gap-1.5 ${disabledLook}`}
            >
              <X size={14} className="text-rose-600 dark:text-rose-400" />
              <span className="text-xs font-medium text-rose-700 dark:text-rose-300">Bajarilmadi</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => openActionModal(isPaused ? "resume" : "pause")}
              className={`flex-1 py-2 bg-amber-100 hover:bg-amber-200 dark:bg-amber-500/10 dark:hover:bg-amber-500/20 border border-amber-200 dark:border-amber-500/30 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                isTimeOver || trial.status === "completed" || trial.status === "failed"
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }`}
            >
              {isPaused ? (
                <>
                  <Play size={14} className="text-amber-700 dark:text-amber-300" />
                  <span className="text-xs font-medium text-amber-800 dark:text-amber-200">Davom ettir</span>
                </>
              ) : (
                <>
                  <Pause size={14} className="text-amber-700 dark:text-amber-300" />
                  <span className="text-xs font-medium text-amber-800 dark:text-amber-200">To'xtatish</span>
                </>
              )}
            </button>

            <button
              onClick={() => openActionModal("delete")}
              className="px-2.5 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-lg transition-all"
            >
              <Trash2 size={14} className="text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={modalOpen}
        title={modalCfg.title}
        description={modalCfg.desc}
        confirmText={modalCfg.confirmText}
        tone={modalCfg.tone}
        icon={modalCfg.icon}
        onConfirm={modalCfg.onConfirm ?? null}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
};
