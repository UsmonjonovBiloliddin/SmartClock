import { TrialCard } from "../Components/Trials/TrialCard";
import { useTrialStore } from "../store/trial.store";
import {
  Trophy,
  CheckCircle,
  Clock,
  Calendar,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { addDays, differenceInCalendarDays, parseISO } from "date-fns";

export interface Trial {
  id: string;
  firstName: string;
  lastName: string;
  status: "active" | "completed" | "failed" | "paused";
  startDate: string; // "yyyy-MM-dd"
  endDate?: string;  // "yyyy-MM-dd" (real finish date)
  totalDays: number;
  telegram?: string;
  description?: string;
}

type StatTone = "success" | "info" | "warning" | "danger" | "neutral";

function plannedEndDate(trial: Trial) {
  // totalDays=1 => start day itself
  return addDays(parseISO(trial.startDate), Math.max(trial.totalDays - 1, 0));
}

function actualEndDate(trial: Trial) {
  return trial.endDate ? parseISO(trial.endDate) : null;
}

function isEarlyFinish(trial: Trial) {
  const actual = actualEndDate(trial);
  if (!actual) return false;
  const planned = plannedEndDate(trial);
  // early => actual earlier than planned
  return differenceInCalendarDays(planned, actual) > 0;
}

function isLateFinish(trial: Trial) {
  const actual = actualEndDate(trial);
  if (!actual) return false;
  const planned = plannedEndDate(trial);
  // late => actual after planned
  return differenceInCalendarDays(actual, planned) > 0;
}

function isOnTimeFinish(trial: Trial) {
  const actual = actualEndDate(trial);
  if (!actual) return false;
  const planned = plannedEndDate(trial);
  return differenceInCalendarDays(actual, planned) === 0;
}

function savedDays(trial: Trial) {
  const actual = actualEndDate(trial);
  if (!actual) return 0;
  const planned = plannedEndDate(trial);
  return Math.max(differenceInCalendarDays(planned, actual), 0);
}

export default function Completed() {
  const { trials } = useTrialStore();

  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [earlyOnly, setEarlyOnly] = useState(false);

  const cardsPerPage = 8;

  // ✅ Umumiy completed (statistika shu bo‘yicha, qidiruvdan mustaqil)
  const allCompleted = useMemo(() => {
    return (trials as Trial[]).filter((t) => t.status === "completed");
  }, [trials]);

  // ✅ Umumiy statistika (search ta’sir qilmaydi)
  const stats = useMemo(() => {
    const total = allCompleted.length;

    const early = allCompleted.filter(isEarlyFinish).length;
    const late = allCompleted.filter(isLateFinish).length;
    const onTime = allCompleted.filter(isOnTimeFinish).length;

    const totalDuration = allCompleted.reduce((sum, t) => sum + (t.totalDays || 0), 0);
    const avgDuration = total ? Math.round(totalDuration / total) : 0;

    const earlyTrials = allCompleted.filter(isEarlyFinish);
    const totalSaved = earlyTrials.reduce((sum, t) => sum + savedDays(t), 0);
    const avgSaved = earlyTrials.length ? Math.round(totalSaved / earlyTrials.length) : 0;

    // Bu oyda tugatganlar (real endDate bo‘lsa real, yo‘q bo‘lsa planned)
    const now = new Date();
    const thisMonth = allCompleted.filter((t) => {
      const d = actualEndDate(t) ?? plannedEndDate(t);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;

    return { total, early, late, onTime, avgDuration, avgSaved, thisMonth };
  }, [allCompleted]);

  // ✅ Ro‘yxat uchun filter (search + earlyOnly)
  const shownTrials = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    let base = [...allCompleted];

    if (earlyOnly) base = base.filter(isEarlyFinish);

    if (q) {
      base = base.filter((t) => {
        const fullName = `${t.firstName} ${t.lastName}`.toLowerCase();
        const telegram = (t.telegram || "").toLowerCase();
        const desc = (t.description || "").toLowerCase();
        return fullName.includes(q) || telegram.includes(q) || desc.includes(q);
      });
    }

    // Sort: newest finished first (real endDate > planned)
    base.sort((a, b) => {
      const da = (actualEndDate(a) ?? plannedEndDate(a)).getTime();
      const db = (actualEndDate(b) ?? plannedEndDate(b)).getTime();
      return db - da;
    });

    return base;
  }, [allCompleted, searchQuery, earlyOnly]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(shownTrials.length / cardsPerPage));
  const indexOfLastCard = currentPage * cardsPerPage;
  const indexOfFirstCard = indexOfLastCard - cardsPerPage;
  const currentCards = shownTrials.slice(indexOfFirstCard, indexOfLastCard);

  useEffect(() => setCurrentPage(1), [searchQuery, earlyOnly]);

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const goToPage = (p: number) => {
    if (p >= 1 && p <= totalPages) setCurrentPage(p);
  };

  const renderPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) pages.push(1, 2, 3, "...", totalPages);
      else if (currentPage >= totalPages - 2)
        pages.push(1, "...", totalPages - 2, totalPages - 1, totalPages);
      else pages.push(1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages);
    }

    return pages.map((p, idx) => (
      <button
        key={idx}
        onClick={() => typeof p === "number" && goToPage(p)}
        disabled={p === "..."}
        className={`min-w-[34px] h-8 px-2 rounded-lg text-xs font-semibold transition-all ${
          p === currentPage
            ? "bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-md shadow-emerald-500/20"
            : p === "..."
            ? "text-gray-400 dark:text-gray-500 cursor-default"
            : "bg-white/80 dark:bg-gray-800/70 border border-gray-200/70 dark:border-gray-700/70 text-gray-700 dark:text-gray-200 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
        }`}
      >
        {p}
      </button>
    ));
  };

  const clearSearch = () => setSearchQuery("");

  return (
    <div className="h-[90vh] flex flex-col overflow-hidden bg-gradient-to-b from-emerald-50/50 to-white dark:from-gray-950 dark:to-gray-900 text-gray-900 dark:text-white border border-emerald-100/60 dark:border-gray-800/70">
      {/* Header */}
      <div className="shrink-0 px-4 md:px-6 py-4 border-b border-emerald-100 dark:border-gray-800 bg-white/85 dark:bg-gray-900/75 backdrop-blur">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-500 shadow-lg shadow-emerald-500/20">
              <Trophy className="text-white" size={22} />
            </div>

            <div className="min-w-0">
              <h1 className="text-xl md:text-2xl font-extrabold tracking-tight">
                Yakunlangan sinovlar
              </h1>
              <p className="text-sm text-emerald-700 dark:text-emerald-300">
                Umumiy natijalar va yakunlanganlar ro‘yxati
              </p>
              <div className="mt-2 h-[3px] w-48 rounded-full bg-gradient-to-r from-emerald-500/80 to-green-500/20" />
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/15 text-xs font-semibold">
              <CheckCircle size={14} />
              Jami: {stats.total}
            </span>
          </div>
        </div>

        {/* Stats (ko‘proq va chiroyli) */}
        <div className="mt-4 grid grid-cols-2 lg:grid-cols-6 gap-3">
          <StatCard title="Jami" value={stats.total} tone="success" icon={<CheckCircle size={18} />} />
          <StatCard title="Vaqtidan oldin" value={stats.early} tone="info" icon={<Sparkles size={18} />} />
          <StatCard title="O‘z vaqtida" value={stats.onTime} tone="neutral" icon={<Clock size={18} />} />
          <StatCard title="Kech" value={stats.late} tone="danger" icon={<TrendingUp size={18} />} />
          <StatCard title="O‘rtacha" value={`${stats.avgDuration} kun`} tone="success" icon={<Clock size={18} />} />
          <StatCard title="Tejalgan (avg)" value={`${stats.avgSaved} kun`} tone="info" icon={<Calendar size={18} />} />
        </div>

        <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          Bu oy yakunlanganlar: <b className="text-gray-700 dark:text-gray-200">{stats.thisMonth}</b>
        </div>
      </div>

      {/* Toolbar (button + search) */}
      <div className="shrink-0 px-4 md:px-6 py-4 border-b border-emerald-100 dark:border-gray-800 bg-white/55 dark:bg-gray-900/45">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            {/* ✅ Early Only button (input oldida) */}
            <button
              onClick={() => setEarlyOnly((p) => !p)}
              className={`h-11 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all border ${
                earlyOnly
                  ? "bg-gradient-to-r from-emerald-500 to-green-500 text-white border-emerald-500/30 shadow-lg shadow-emerald-500/20"
                  : "bg-white/90 dark:bg-gray-800/70 text-gray-800 dark:text-gray-100 border-gray-200/70 dark:border-gray-700/70 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
              }`}
              title="Vaqtidan oldin bitirganlar"
            >
              <Sparkles size={16} />
              Vaqtidan oldin bitirganlar
            </button>

            {/* Search */}
            <div className="relative w-full sm:w-[460px] max-w-full">
              <div className="absolute left-3 top-1/2 -translate-y-1/2">
                <Search className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>

              <input
                type="text"
                placeholder="Ism, telegram yoki tavsif bo‘yicha qidirish..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 pl-10 pr-10 rounded-xl bg-white/90 dark:bg-gray-800/70 border border-emerald-200/70 dark:border-gray-700/70 text-sm outline-none focus:border-emerald-500 dark:focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/15"
              />

              {searchQuery && (
                <button
                  onClick={clearSearch}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/60 transition-colors"
                  aria-label="Tozalash"
                  title="Tozalash"
                >
                  <X size={14} className="text-gray-500 dark:text-gray-200" />
                </button>
              )}
            </div>
          </div>

          <div className="text-xs text-gray-500 dark:text-gray-400">
            Ko‘rsatilmoqda:{" "}
            <b className="text-gray-700 dark:text-gray-200">
              {shownTrials.length}
            </b>{" "}
            ta
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4">
        {shownTrials.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center">
            <div className="w-20 h-20 mb-4 rounded-2xl bg-white/80 dark:bg-gray-800/70 flex items-center justify-center border border-emerald-200/60 dark:border-gray-700/70 shadow-sm">
              <CheckCircle className="text-emerald-600 dark:text-emerald-400" size={34} />
            </div>

            <h3 className="text-lg font-bold">
              {searchQuery || earlyOnly ? "Natija topilmadi" : "Hali yakunlangan sinovlar yo‘q"}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 text-center max-w-sm">
              {searchQuery
                ? `"${searchQuery}" bo‘yicha natija yo‘q.`
                : earlyOnly
                ? "Vaqtidan oldin yakunlangan sinovlar topilmadi."
                : "Sinovlar yakunlanganda shu yerda ko‘rinadi."}
            </p>

            {(searchQuery || earlyOnly) && (
              <div className="mt-4 flex items-center gap-2">
                {searchQuery && (
                  <button
                    onClick={clearSearch}
                    className="px-4 py-2 rounded-xl bg-white/90 dark:bg-gray-800/70 border border-gray-200/70 dark:border-gray-700/70 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-semibold"
                  >
                    Qidiruvni tozalash
                  </button>
                )}
                {earlyOnly && (
                  <button
                    onClick={() => setEarlyOnly(false)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-500 text-white text-sm font-semibold shadow-lg shadow-emerald-500/20 hover:opacity-95 active:scale-[0.98]"
                  >
                    Barchasini ko‘rish
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                {indexOfFirstCard + 1}-{Math.min(indexOfLastCard, shownTrials.length)} /{" "}
                {shownTrials.length}
              </div>

              <div className="text-xs text-gray-500 dark:text-gray-400">
                Sahifa {currentPage}/{totalPages}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {currentCards.map((trial: Trial) => (
                <div key={trial.id} className="transform transition-all duration-200 hover:scale-[1.01]">
                  <TrialCard trial={trial} />
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Pagination */}
      {shownTrials.length > 0 && totalPages > 1 && (
        <div className="shrink-0 px-4 md:px-6 py-3 border-t border-emerald-100 dark:border-gray-800 bg-white/80 dark:bg-gray-900/70 backdrop-blur">
          <div className="flex items-center justify-between gap-3">
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {indexOfFirstCard + 1}-{Math.min(indexOfLastCard, shownTrials.length)} ko‘rsatilmoqda
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 rounded-lg bg-white/80 dark:bg-gray-800/70 border border-gray-200/70 dark:border-gray-700/70 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                title="Oldingi"
              >
                <ChevronLeft size={16} className="text-gray-700 dark:text-gray-200" />
              </button>

              <div className="flex items-center gap-1">{renderPageNumbers()}</div>

              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg bg-white/80 dark:bg-gray-800/70 border border-gray-200/70 dark:border-gray-700/70 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                title="Keyingi"
              >
                <ChevronRight size={16} className="text-gray-700 dark:text-gray-200" />
              </button>
            </div>

            <div className="hidden sm:block text-xs text-gray-500 dark:text-gray-400">
              Har sahifada {cardsPerPage} ta
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  tone = "neutral",
}: {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  tone?: StatTone;
}) {
  const tones: Record<StatTone, string> = {
    success:
      "border-emerald-200/70 dark:border-emerald-700/30 bg-white/90 dark:bg-gray-800/70",
    info:
      "border-cyan-200/70 dark:border-cyan-700/30 bg-white/90 dark:bg-gray-800/70",
    warning:
      "border-amber-200/70 dark:border-amber-700/30 bg-white/90 dark:bg-gray-800/70",
    danger:
      "border-rose-200/70 dark:border-rose-700/30 bg-white/90 dark:bg-gray-800/70",
    neutral:
      "border-gray-200/70 dark:border-gray-700/70 bg-white/90 dark:bg-gray-800/70",
  };

  return (
    <div className={`rounded-2xl p-3 border shadow-sm ${tones[tone]}`}>
      <div className="flex items-center gap-2">
        <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/15">
          <span className="text-emerald-700 dark:text-emerald-300">{icon}</span>
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">{title}</p>
          <p className="text-lg font-extrabold text-gray-900 dark:text-white leading-tight">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}
