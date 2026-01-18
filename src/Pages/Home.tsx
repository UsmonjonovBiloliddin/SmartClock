import { useEffect, useMemo, useState } from "react";
import { useTrialStore } from "../store/trial.store";
import { differenceInSeconds, parseISO, format } from "date-fns";
import { TrialFilters } from "../Components/Trials/TrialFilters";
import { TrialCard } from "../Components/Trials/TrialCard";
import { TrialFormModal } from "../Components/Trials/TrialFormModal";
import { checkNotifications } from "../utils/notificationChecker";
import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Users,
  CheckCircle,
  XCircle,
  PauseCircle,
  Clock,
} from "lucide-react";

type FilterType = "all" | "active" | "completed" | "failed" | "paused";

type TrialWithEnd = {
  id: string;
  firstName: string;
  lastName: string;
  telegram?: string;
  description?: string;
  startDate: string;
  totalDays: number;
  status: "active" | "completed" | "failed" | "paused";
  endDate?: string;
};

const toEndOfDayISO = (dateISO: string) => `${dateISO}T23:59:59`;

const remainingSeconds = (trial: TrialWithEnd, now: Date) => {
  const endAtISO = trial.endDate
    ? toEndOfDayISO(trial.endDate)
    : (() => {
        const start = parseISO(`${trial.startDate}T00:00:00`);
        const end = new Date(start);
        end.setDate(end.getDate() + (trial.totalDays - 1));
        const endDateOnly = format(end, "yyyy-MM-dd");
        return toEndOfDayISO(endDateOnly);
      })();

  const end = parseISO(endAtISO);
  const sec = differenceInSeconds(end, now);
  return sec > 0 ? sec : 0;
};

export default function Home() {
  const { trials } = useTrialStore();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // re-render + notification checker har 1 sekund
  const [nowTick, setNowTick] = useState(() => Date.now());
  useEffect(() => {
    const interval = window.setInterval(() => {
      checkNotifications; // ✅ shu ishlashi kerak edi
      setNowTick(Date.now());
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const cardsPerPage = 4;

  const filteredTrials = useMemo(() => {
    const now = new Date(nowTick);

    const q = search.trim().toLowerCase();

    const result = (trials as TrialWithEnd[])
      .filter((trial) => {
        const fullName = `${trial.firstName} ${trial.lastName}`.toLowerCase();
        const telegram = (trial.telegram || "").toLowerCase();
        const desc = (trial.description || "").toLowerCase();

        const matchSearch =
          !q ||
          fullName.includes(q) ||
          telegram.includes(q) ||
          desc.includes(q);

        const matchFilter = filter === "all" || trial.status === filter;

        return matchSearch && matchFilter;
      })
      // qolgan vaqt bo'yicha sort (kam qolgan tepada)
      .sort((a, b) => remainingSeconds(a, now) - remainingSeconds(b, now));

    return result;
  }, [trials, search, filter, nowTick]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTrials.length / cardsPerPage),
  );
  const indexOfLastCard = currentPage * cardsPerPage;
  const indexOfFirstCard = indexOfLastCard - cardsPerPage;
  const currentCards = filteredTrials.slice(indexOfFirstCard, indexOfLastCard);

  useEffect(() => setCurrentPage(1), [search, filter]);
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const dashboardStats = useMemo(() => {
    const totalTrials = trials.length;
    const completedTrials = trials.filter(
      (t) => t.status === "completed",
    ).length;
    const failedTrials = trials.filter((t) => t.status === "failed").length;
    const pausedTrials = trials.filter((t) => t.status === "paused").length;
    const activeTrials = trials.filter((t) => t.status === "active").length;

    return {
      totalTrials,
      completedTrials,
      failedTrials,
      pausedTrials,
      activeTrials,
    };
  }, [trials]);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const renderPageNumbers = () => {
    const pages: (number | "...")[] = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) pages.push(1, 2, 3, "...", totalPages);
      else if (currentPage >= totalPages - 2)
        pages.push(1, "...", totalPages - 2, totalPages - 1, totalPages);
      else
        pages.push(
          1,
          "...",
          currentPage - 1,
          currentPage,
          currentPage + 1,
          "...",
          totalPages,
        );
    }

    return pages.map((page, index) => (
      <button
        key={index}
        onClick={() => typeof page === "number" && goToPage(page)}
        disabled={page === "..."}
        className={`min-w-[36px] h-9 px-2 rounded-lg flex items-center justify-center text-sm font-medium transition-all ${
          page === currentPage
            ? "bg-cyan-600 dark:bg-cyan-500 text-white shadow-md"
            : page === "..."
              ? "text-gray-400 dark:text-gray-500 cursor-default"
              : "bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
        }`}
      >
        {page}
      </button>
    ));
  };

  return (
    <div className="h-[90dvh] flex flex-col bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900 text-gray-900 dark:text-white overflow-hidden">
      {/* Header */}
      <div className="shrink-0 px-4 py-4 border-b border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-gray-900/50 backdrop-blur">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Sinovlar Boshqaruvi
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Barcha foydalanuvchi sinovlarini kuzatish va boshqarish
            </p>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="shrink-0 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-4 py-2 rounded-lg font-medium inline-flex items-center gap-2 transition-all shadow-lg hover:shadow-cyan-500/20"
          >
            <Plus size={18} />
            Yangi sinov
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="shrink-0 px-4 py-4 border-b border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-900/30">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                  Umumiy
                </p>
                <p className="text-2xl font-bold mt-1">
                  {dashboardStats.totalTrials}
                </p>
              </div>
              <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <Users size={18} className="text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              Jami sinovlar
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 border border-emerald-200 dark:border-emerald-700/30 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                  Bajargan
                </p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                  {dashboardStats.completedTrials}
                </p>
              </div>
              <div className="p-2 bg-emerald-100 dark:bg-emerald-900/20 rounded-lg">
                <CheckCircle
                  size={18}
                  className="text-emerald-600 dark:text-emerald-400"
                />
              </div>
            </div>
            <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              {dashboardStats.totalTrials > 0
                ? `${Math.round((dashboardStats.completedTrials / dashboardStats.totalTrials) * 100)}%`
                : "0%"}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 border border-rose-200 dark:border-rose-700/30 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                  Bajarmagan
                </p>
                <p className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1">
                  {dashboardStats.failedTrials}
                </p>
              </div>
              <div className="p-2 bg-rose-100 dark:bg-rose-900/20 rounded-lg">
                <XCircle
                  size={18}
                  className="text-rose-600 dark:text-rose-400"
                />
              </div>
            </div>
            <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              {dashboardStats.totalTrials > 0
                ? `${Math.round((dashboardStats.failedTrials / dashboardStats.totalTrials) * 100)}%`
                : "0%"}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-700/30 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                  To'xtagan
                </p>
                <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                  {dashboardStats.pausedTrials}
                </p>
              </div>
              <div className="p-2 bg-amber-100 dark:bg-amber-900/20 rounded-lg">
                <PauseCircle
                  size={18}
                  className="text-amber-600 dark:text-amber-400"
                />
              </div>
            </div>
            <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              Vaqtincha
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 border border-cyan-200 dark:border-cyan-700/30 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                  Faol
                </p>
                <p className="text-2xl font-bold text-cyan-600 dark:text-cyan-400 mt-1">
                  {dashboardStats.activeTrials}
                </p>
              </div>
              <div className="p-2 bg-cyan-100 dark:bg-cyan-900/20 rounded-lg">
                <Clock size={18} className="text-cyan-600 dark:text-cyan-400" />
              </div>
            </div>
            <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              Davom etmoqda
            </div>
          </div>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="shrink-0 px-4 py-4 bg-gray-50/50 dark:bg-gray-900/30 border-b border-gray-200 dark:border-gray-800">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            {/* search */}
            <div className="w-full sm:w-[420px] max-w-full relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2">
                <Search
                  size={18}
                  className="text-gray-400 dark:text-gray-500"
                />
              </div>
              <input
                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 dark:focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 dark:focus:ring-cyan-400/20 transition-all"
                placeholder="Ism, telegram yoki tavsif bo'yicha qidirish..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {/* filters */}
            <div className="flex items-center gap-2">
              <TrialFilters filter={filter} setFilter={setFilter} />
            </div>
          </div>

          <div className="text-sm text-gray-600 dark:text-gray-400">
            {filteredTrials.length} ta sinov topildi
          </div>
        </div>
      </div>

      {/* Cards area (FAKAT SHU joy scroll bo'ladi) */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 py-6 bg-gray-50 dark:bg-gray-900/50">
        {currentCards.length === 0 ? (
          <div className="h-full flex items-center justify-center min-h-[260px]">
            <div className="text-center max-w-md">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center border border-gray-200 dark:border-gray-700">
                <Search
                  size={32}
                  className="text-gray-400 dark:text-gray-500"
                />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Hech qanday sinov topilmadi
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                {search
                  ? `"${search}" bo'yicha natija topilmadi`
                  : "Birinchi sinovni qo'shishni boshlang"}
              </p>
              {!search && (
                <button
                  onClick={() => setModalOpen(true)}
                  className="mt-6 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-6 py-2.5 rounded-lg font-medium inline-flex items-center gap-2 transition-all shadow-lg hover:shadow-cyan-500/20"
                >
                  <Plus size={18} />
                  Birinchi sinovni qo'shish
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {currentCards.map((trial) => (
              <TrialCard key={trial.id} trial={trial as any} />
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="shrink-0 px-4 py-4 border-t border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <div className="flex items-center justify-center gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:bg-gray-50 dark:disabled:bg-gray-900 disabled:text-gray-400 dark:disabled:text-gray-600 disabled:cursor-not-allowed rounded-lg transition-colors border border-gray-300 dark:border-gray-700"
                title="Oldingi sahifa"
              >
                <ChevronLeft
                  size={18}
                  className="text-gray-700 dark:text-gray-300"
                />
              </button>

              <div className="flex items-center gap-1 mx-2">
                {renderPageNumbers()}
              </div>

              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:bg-gray-50 dark:disabled:bg-gray-900 disabled:text-gray-400 dark:disabled:text-gray-600 disabled:cursor-not-allowed rounded-lg transition-colors border border-gray-300 dark:border-gray-700"
                title="Keyingi sahifa"
              >
                <ChevronRight
                  size={18}
                  className="text-gray-700 dark:text-gray-300"
                />
              </button>
            </div>
          </div>
        </div>
      )}

      {modalOpen && <TrialFormModal onClose={() => setModalOpen(false)} />}
    </div>
  );
}
