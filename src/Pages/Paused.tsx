import { TrialCard } from "../Components/Trials/TrialCard";
import { useTrialStore } from "../store/trial.store";
import {
  PauseCircle,
  Pause,
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  Hourglass,
  RefreshCw,
  Zap,
  Sparkles,
  Timer,
} from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { addDays, differenceInCalendarDays, parseISO } from "date-fns";

interface Trial {
  id: string;
  firstName: string;
  lastName: string;
  status: "active" | "completed" | "failed" | "paused";
  startDate: string; // yyyy-MM-dd
  endDate?: string;
  totalDays: number;
  telegram?: string;
  description?: string;
  progress?: number;
}

interface Stats {
  total: number;
  avgDuration: number;
  thisMonth: number;
  longest: number;
  deadlineSoon: number;
  longPause: number;
}

function plannedEndDate(t: Trial) {
  // totalDays=1 => same day
  return addDays(parseISO(t.startDate), Math.max(t.totalDays - 1, 0));
}

function remainingDays(t: Trial) {
  const today = new Date();
  const end = plannedEndDate(t);
  return differenceInCalendarDays(end, today);
}

export default function Paused() {
  const { trials } = useTrialStore();

  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");

  // ✅ Filter buttons
  const [onlyLongPause, setOnlyLongPause] = useState(false);
  const [onlyDeadlineSoon, setOnlyDeadlineSoon] = useState(false);

  const cardsPerPage = 8;

  // ✅ All paused (stats mustaqil)
  const allPaused = useMemo(() => {
    return (trials as Trial[]).filter((t) => t.status === "paused");
  }, [trials]);

  // ✅ Stats: qidiruvdan mustaqil
  const stats: Stats = useMemo(() => {
    const total = allPaused.length;

    const totalDuration = allPaused.reduce((sum, t) => sum + (t.totalDays || 0), 0);
    const avgDuration = total ? Math.round(totalDuration / total) : 0;

    const now = new Date();
    const thisMonth = allPaused.filter((t) => {
      const d = plannedEndDate(t);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;

    const longest = allPaused.length ? Math.max(...allPaused.map((t) => t.totalDays || 0)) : 0;

    const deadlineSoon = allPaused.filter((t) => remainingDays(t) <= 3).length; // 3 kun ichida
    const longPause = allPaused.filter((t) => (t.totalDays || 0) >= 7).length; // 7+ kun

    return { total, avgDuration, thisMonth, longest, deadlineSoon, longPause };
  }, [allPaused]);

  // ✅ Shown list (search + filters)
  const shownTrials = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let base = [...allPaused];

    // Button filters
    if (onlyLongPause) base = base.filter((t) => (t.totalDays || 0) >= 7);
    if (onlyDeadlineSoon) base = base.filter((t) => remainingDays(t) <= 3);

    // Search
    if (q) {
      base = base.filter((t) => {
        const fullName = `${t.firstName} ${t.lastName}`.toLowerCase();
        const telegram = (t.telegram || "").toLowerCase();
        const desc = (t.description || "").toLowerCase();
        return fullName.includes(q) || telegram.includes(q) || desc.includes(q);
      });
    }

    // Sort: deadline yaqin (remainingDays kichikdan)
    base.sort((a, b) => remainingDays(a) - remainingDays(b));

    return base;
  }, [allPaused, searchQuery, onlyLongPause, onlyDeadlineSoon]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(shownTrials.length / cardsPerPage));
  const indexOfLastCard = currentPage * cardsPerPage;
  const indexOfFirstCard = indexOfLastCard - cardsPerPage;
  const currentCards = shownTrials.slice(indexOfFirstCard, indexOfLastCard);

  useEffect(() => setCurrentPage(1), [searchQuery, onlyLongPause, onlyDeadlineSoon]);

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
            ? "bg-gradient-to-r from-purple-500 to-violet-500 text-white shadow-md shadow-purple-500/20"
            : p === "..."
            ? "text-gray-400 dark:text-gray-500 cursor-default"
            : "bg-white/85 dark:bg-gray-800/70 border border-gray-200/70 dark:border-gray-700/70 text-gray-700 dark:text-gray-200 hover:bg-purple-50 dark:hover:bg-purple-900/20"
        }`}
      >
        {p}
      </button>
    ));
  };

  const clearSearch = () => setSearchQuery("");

  return (
    <div className="h-[90vh] flex flex-col overflow-hidden bg-gradient-to-b from-purple-50/40 to-white dark:from-gray-950 dark:to-gray-900 text-gray-900 dark:text-white border border-purple-100/60 dark:border-gray-800/70">
      {/* Header */}
      <div className="shrink-0 px-4 md:px-6 py-4 border-b border-purple-100 dark:border-gray-800 bg-white/85 dark:bg-gray-900/75 backdrop-blur">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-purple-500 to-violet-500 shadow-lg shadow-purple-500/20">
              <PauseCircle className="text-white" size={22} />
            </div>

            <div className="min-w-0">
              <h1 className="text-xl md:text-2xl font-extrabold tracking-tight">
                To‘xtatilgan sinovlar
              </h1>
              <p className="text-sm text-purple-700 dark:text-purple-300">
                Pauzadagi sinovlarni qayta faollashtirish uchun nazorat
              </p>
              <div className="mt-2 h-[3px] w-48 rounded-full bg-gradient-to-r from-purple-500/80 to-violet-500/20" />
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/15 text-xs font-semibold">
              <Pause size={14} />
              Jami: {stats.total}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-4 grid grid-cols-2 lg:grid-cols-6 gap-3">
          <StatCard title="Jami" value={stats.total} icon={<Pause size={18} />} />
          <StatCard title="O‘rtacha" value={`${stats.avgDuration} kun`} icon={<Clock size={18} />} />
          <StatCard title="Bu oy" value={stats.thisMonth} icon={<Calendar size={18} />} />
          <StatCard title="Eng uzun" value={`${stats.longest} kun`} icon={<Hourglass size={18} />} />
          <StatCard title="Deadline yaqin" value={stats.deadlineSoon} icon={<Timer size={18} />} />
          <StatCard title="Uzoq pauza (7+)" value={stats.longPause} icon={<Sparkles size={18} />} />
        </div>

         <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          Bu oy yakunlanganlar: <b className="text-gray-700 dark:text-gray-200">{stats.thisMonth}</b>
        </div>
      </div>

      {/* Toolbar */}
      <div className="shrink-0 px-4 md:px-6 py-4 border-b border-purple-100 dark:border-gray-800 bg-white/55 dark:bg-gray-900/45">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            {/* Filter buttons */}
            <button
              onClick={() => setOnlyLongPause((p) => !p)}
              className={`h-11 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all border ${
                onlyLongPause
                  ? "bg-gradient-to-r from-purple-500 to-violet-500 text-white border-purple-500/30 shadow-lg shadow-purple-500/20"
                  : "bg-white/90 dark:bg-gray-800/70 text-gray-800 dark:text-gray-100 border-gray-200/70 dark:border-gray-700/70 hover:bg-purple-50 dark:hover:bg-purple-900/20"
              }`}
              title="7+ kunlik sinovlarni ko‘rsatish"
            >
              <Sparkles size={16} />
              Uzoq pauza
            </button>

            <button
              onClick={() => setOnlyDeadlineSoon((p) => !p)}
              className={`h-11 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all border ${
                onlyDeadlineSoon
                  ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white border-violet-500/30 shadow-lg shadow-violet-500/20"
                  : "bg-white/90 dark:bg-gray-800/70 text-gray-800 dark:text-gray-100 border-gray-200/70 dark:border-gray-700/70 hover:bg-violet-50 dark:hover:bg-violet-900/20"
              }`}
              title="3 kun ichida tugaydiganlar"
            >
              <Timer size={16} />
              Deadline yaqin
            </button>

            {/* Search */}
            <div className="relative w-full sm:w-[460px] max-w-full">
              <div className="absolute left-3 top-1/2 -translate-y-1/2">
                <Search className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              </div>

              <input
                type="text"
                placeholder="Ism, telegram yoki tavsif bo‘yicha qidirish..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 pl-10 pr-10 rounded-xl bg-white/90 dark:bg-gray-800/70 border border-purple-200/70 dark:border-gray-700/70 text-sm outline-none focus:border-purple-500 dark:focus:border-purple-400 focus:ring-2 focus:ring-purple-500/15"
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
            <b className="text-gray-700 dark:text-gray-200">{shownTrials.length}</b> ta
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4">
        {shownTrials.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center">
            <div className="w-20 h-20 mb-4 rounded-2xl bg-white/80 dark:bg-gray-800/70 flex items-center justify-center border border-purple-200/60 dark:border-gray-700/70 shadow-sm">
              <Zap className="text-purple-600 dark:text-purple-400" size={34} />
            </div>

            <h3 className="text-lg font-bold">
              {searchQuery || onlyLongPause || onlyDeadlineSoon
                ? "Natija topilmadi"
                : "To‘xtatilgan sinovlar yo‘q"}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 text-center max-w-sm">
              {searchQuery
                ? `"${searchQuery}" bo‘yicha natija yo‘q.`
                : onlyLongPause
                ? "Uzoq pauzadagi sinovlar topilmadi."
                : onlyDeadlineSoon
                ? "Deadline yaqin bo‘lgan paused sinovlar topilmadi."
                : "Hozircha hammasi faol yoki yakunlangan holatda."}
            </p>

            {(searchQuery || onlyLongPause || onlyDeadlineSoon) && (
              <div className="mt-4 flex items-center gap-2">
                {searchQuery && (
                  <button
                    onClick={clearSearch}
                    className="px-4 py-2 rounded-xl bg-white/90 dark:bg-gray-800/70 border border-gray-200/70 dark:border-gray-700/70 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-semibold"
                  >
                    Qidiruvni tozalash
                  </button>
                )}

                {(onlyLongPause || onlyDeadlineSoon) && (
                  <button
                    onClick={() => {
                      setOnlyLongPause(false);
                      setOnlyDeadlineSoon(false);
                    }}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-violet-500 text-white text-sm font-semibold shadow-lg shadow-purple-500/20 hover:opacity-95 active:scale-[0.98]"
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
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
                <RefreshCw size={16} className="text-purple-600 dark:text-purple-400" />
                {indexOfFirstCard + 1}-{Math.min(indexOfLastCard, shownTrials.length)} / {shownTrials.length}
              </div>

              <div className="text-xs text-gray-500 dark:text-gray-400">
                Sahifa {currentPage}/{totalPages}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {currentCards.map((trial: Trial) => (
                <div
                  key={trial.id}
                  className="transform transition-all duration-200 hover:scale-[1.01]"
                >
                  <TrialCard trial={trial} />
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Pagination */}
      {shownTrials.length > 0 && totalPages > 1 && (
        <div className="shrink-0 px-4 md:px-6 py-3 border-t border-purple-100 dark:border-gray-800 bg-white/80 dark:bg-gray-900/70 backdrop-blur">
          <div className="flex items-center justify-between gap-3">
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {indexOfFirstCard + 1}-{Math.min(indexOfLastCard, shownTrials.length)} ko‘rsatilmoqda
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 rounded-lg bg-white/80 dark:bg-gray-800/70 border border-gray-200/70 dark:border-gray-700/70 hover:bg-purple-50 dark:hover:bg-purple-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                title="Oldingi"
              >
                <ChevronLeft size={16} className="text-gray-700 dark:text-gray-200" />
              </button>

              <div className="flex items-center gap-1">{renderPageNumbers()}</div>

              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg bg-white/80 dark:bg-gray-800/70 border border-gray-200/70 dark:border-gray-700/70 hover:bg-purple-50 dark:hover:bg-purple-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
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
}: {
  title: string;
  value: number | string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl p-3 border border-purple-200/60 dark:border-gray-700/70 bg-white/90 dark:bg-gray-800/70 shadow-sm">
      <div className="flex items-center gap-2">
        <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/15">
          <span className="text-purple-700 dark:text-purple-300">{icon}</span>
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
