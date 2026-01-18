import { TrialCard } from "../Components/Trials/TrialCard";
import { useTrialStore } from "../store/trial.store";
import {
  XCircle,
  AlertTriangle,
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  Sparkles,
  TrendingDown,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { addDays, differenceInCalendarDays, parseISO } from "date-fns";

interface Trial {
  id: string;
  firstName: string;
  lastName: string;
  status: "active" | "completed" | "failed" | "paused";
  startDate: string; // yyyy-MM-dd
  endDate?: string;  // yyyy-MM-dd (real finish date)
  totalDays: number;
  telegram?: string;
  description?: string;
  progress?: number;
}

type StatTone = "danger" | "warning" | "neutral" | "info";

function plannedEndDate(trial: Trial) {
  // totalDays=1 => same day
  return addDays(parseISO(trial.startDate), Math.max(trial.totalDays - 1, 0));
}

function actualEndDate(trial: Trial) {
  return trial.endDate ? parseISO(trial.endDate) : null;
}

function isEarlyFail(trial: Trial) {
  const actual = actualEndDate(trial);
  if (!actual) return false;
  const planned = plannedEndDate(trial);
  return differenceInCalendarDays(planned, actual) > 0; // actual earlier than planned
}

function isLateFail(trial: Trial) {
  const actual = actualEndDate(trial);
  if (!actual) return false;
  const planned = plannedEndDate(trial);
  return differenceInCalendarDays(actual, planned) > 0; // actual after planned
}

export default function Failed() {
  const { trials } = useTrialStore();

  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [earlyOnly, setEarlyOnly] = useState(false);

  const cardsPerPage = 8;

  // ✅ Umumiy failed (statistika shu bo‘yicha, qidiruvdan mustaqil)
  const allFailed = useMemo(() => {
    return (trials as Trial[]).filter((t) => t.status === "failed");
  }, [trials]);

  // ✅ Umumiy statistika (search ta’sir qilmaydi)
  const stats = useMemo(() => {
    const total = allFailed.length;

    const totalDuration = allFailed.reduce((sum, t) => sum + (t.totalDays || 0), 0);
    const avgDuration = total ? Math.round(totalDuration / total) : 0;

    const early = allFailed.filter(isEarlyFail).length;
    const late = allFailed.filter(isLateFail).length;

    const now = new Date();
    const thisMonth = allFailed.filter((t) => {
      const d = actualEndDate(t) ?? plannedEndDate(t);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;

    const last = new Date(now);
    last.setMonth(now.getMonth() - 1);

    const lastMonth = allFailed.filter((t) => {
      const d = actualEndDate(t) ?? plannedEndDate(t);
      return d.getMonth() === last.getMonth() && d.getFullYear() === last.getFullYear();
    }).length;

    return { total, avgDuration, thisMonth, lastMonth, early, late };
  }, [allFailed]);

  // ✅ Ro‘yxat (search + earlyOnly)
  const shownTrials = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let base = [...allFailed];

    if (earlyOnly) base = base.filter(isEarlyFail);

    if (q) {
      base = base.filter((t) => {
        const fullName = `${t.firstName} ${t.lastName}`.toLowerCase();
        const telegram = (t.telegram || "").toLowerCase();
        const desc = (t.description || "").toLowerCase();
        return fullName.includes(q) || telegram.includes(q) || desc.includes(q);
      });
    }

    // newest end first (real endDate > planned)
    base.sort((a, b) => {
      const da = (actualEndDate(a) ?? plannedEndDate(a)).getTime();
      const db = (actualEndDate(b) ?? plannedEndDate(b)).getTime();
      return db - da;
    });

    return base;
  }, [allFailed, searchQuery, earlyOnly]);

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
            ? "bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-md shadow-rose-500/20"
            : p === "..."
            ? "text-gray-400 dark:text-gray-500 cursor-default"
            : "bg-white/85 dark:bg-gray-800/70 border border-gray-200/70 dark:border-gray-700/70 text-gray-700 dark:text-gray-200 hover:bg-rose-50 dark:hover:bg-rose-900/20"
        }`}
      >
        {p}
      </button>
    ));
  };

  const clearSearch = () => setSearchQuery("");

  return (
    <div className="h-[90vh] flex flex-col overflow-hidden bg-gradient-to-b from-rose-50/50 to-white dark:from-gray-950 dark:to-gray-900 text-gray-900 dark:text-white border border-rose-100/60 dark:border-gray-800/70">
      {/* Header */}
      <div className="shrink-0 px-4 md:px-6 py-4 border-b border-rose-100 dark:border-gray-800 bg-white/85 dark:bg-gray-900/75 backdrop-blur">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-rose-500 to-orange-500 shadow-lg shadow-rose-500/20">
              <XCircle className="text-white" size={22} />
            </div>

            <div className="min-w-0">
              <h1 className="text-xl md:text-2xl font-extrabold tracking-tight">
                Bajarilmagan sinovlar
              </h1>
              <p className="text-sm text-rose-700 dark:text-rose-300">
                Muammo bo‘lgan sinovlarni tahlil va nazorat
              </p>
              <div className="mt-2 h-[3px] w-48 rounded-full bg-gradient-to-r from-rose-500/80 to-orange-500/20" />
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/15 text-xs font-semibold">
              <AlertTriangle size={14} />
              Jami: {stats.total}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-4 grid grid-cols-2 lg:grid-cols-6 gap-3">
          <StatCard title="Jami" value={stats.total} tone="danger" icon={<AlertTriangle size={18} />} />
          <StatCard title="Bu oy" value={stats.thisMonth} tone="warning" icon={<Calendar size={18} />} />
          <StatCard title="O‘tgan oy" value={stats.lastMonth} tone="neutral" icon={<Calendar size={18} />} />
          <StatCard title="O‘rtacha" value={`${stats.avgDuration} kun`} tone="neutral" icon={<Clock size={18} />} />
          <StatCard title="Deadline’dan oldin" value={stats.early} tone="info" icon={<Sparkles size={18} />} />
          <StatCard title="Deadline’dan keyin" value={stats.late} tone="danger" icon={<TrendingDown size={18} />} />
        </div>
         <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          Bu oy yakunlanganlar: <b className="text-gray-700 dark:text-gray-200">{stats.thisMonth}</b>
        </div>
      </div>


      

      {/* Toolbar (button + search) */}
      <div className="shrink-0 px-4 md:px-6 py-4 border-b border-rose-100 dark:border-gray-800 bg-white/55 dark:bg-gray-900/45">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            {/* ✅ Early Only button */}
            <button
              onClick={() => setEarlyOnly((p) => !p)}
              className={`h-11 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all border ${
                earlyOnly
                  ? "bg-gradient-to-r from-rose-500 to-orange-500 text-white border-rose-500/30 shadow-lg shadow-rose-500/20"
                  : "bg-white/90 dark:bg-gray-800/70 text-gray-800 dark:text-gray-100 border-gray-200/70 dark:border-gray-700/70 hover:bg-rose-50 dark:hover:bg-rose-900/20"
              }`}
              title="Vaqtidan oldin bajarilmaganlar"
            >
              <Sparkles size={16} />
              Vaqtidan oldin yiqilganlar
            </button>

            {/* Search */}
            <div className="relative w-full sm:w-[460px] max-w-full">
              <div className="absolute left-3 top-1/2 -translate-y-1/2">
                <Search className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              </div>

              <input
                type="text"
                placeholder="Ism, telegram yoki tavsif bo‘yicha qidirish..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 pl-10 pr-10 rounded-xl bg-white/90 dark:bg-gray-800/70 border border-rose-200/70 dark:border-gray-700/70 text-sm outline-none focus:border-rose-500 dark:focus:border-rose-400 focus:ring-2 focus:ring-rose-500/15"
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
            <div className="w-20 h-20 mb-4 rounded-2xl bg-white/80 dark:bg-gray-800/70 flex items-center justify-center border border-rose-200/60 dark:border-gray-700/70 shadow-sm">
              <XCircle className="text-rose-600 dark:text-rose-400" size={34} />
            </div>

            <h3 className="text-lg font-bold">
              {searchQuery || earlyOnly ? "Natija topilmadi" : "Bajarilmagan sinovlar yo‘q"}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 text-center max-w-sm">
              {searchQuery
                ? `"${searchQuery}" bo‘yicha natija yo‘q.`
                : earlyOnly
                ? "Deadline’dan oldin bajarilmagan sinovlar topilmadi."
                : "Hozircha bajarilmagan sinovlar yo‘q."}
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
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 text-white text-sm font-semibold shadow-lg shadow-rose-500/20 hover:opacity-95 active:scale-[0.98]"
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
        <div className="shrink-0 px-4 md:px-6 py-3 border-t border-rose-100 dark:border-gray-800 bg-white/80 dark:bg-gray-900/70 backdrop-blur">
          <div className="flex items-center justify-between gap-3">
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {indexOfFirstCard + 1}-{Math.min(indexOfLastCard, shownTrials.length)} ko‘rsatilmoqda
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 rounded-lg bg-white/80 dark:bg-gray-800/70 border border-gray-200/70 dark:border-gray-700/70 hover:bg-rose-50 dark:hover:bg-rose-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                title="Oldingi"
              >
                <ChevronLeft size={16} className="text-gray-700 dark:text-gray-200" />
              </button>

              <div className="flex items-center gap-1">{renderPageNumbers()}</div>

              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg bg-white/80 dark:bg-gray-800/70 border border-gray-200/70 dark:border-gray-700/70 hover:bg-rose-50 dark:hover:bg-rose-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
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
    danger: "border-rose-200/70 dark:border-rose-700/30 bg-white/90 dark:bg-gray-800/70",
    warning: "border-orange-200/70 dark:border-orange-700/30 bg-white/90 dark:bg-gray-800/70",
    info: "border-cyan-200/70 dark:border-cyan-700/30 bg-white/90 dark:bg-gray-800/70",
    neutral: "border-gray-200/70 dark:border-gray-700/70 bg-white/90 dark:bg-gray-800/70",
  };

  return (
    <div className={`rounded-2xl p-3 border shadow-sm ${tones[tone]}`}>
      <div className="flex items-center gap-2">
        <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/15">
          <span className="text-rose-700 dark:text-rose-300">{icon}</span>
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
