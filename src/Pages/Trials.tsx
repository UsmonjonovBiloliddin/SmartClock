import { useEffect, useMemo, useState } from "react";
import { useTrialStore } from "../store/trial.store";
import { differenceInSeconds, parseISO } from "date-fns";
import { TrialFilters } from "../Components/Trials/TrialFilters";
import { TrialCard } from "../Components/Trials/TrialCard";
import { TrialFormModal } from "../Components/Trials/TrialFormModal";
import { checkNotifications } from "../utils/notificationChecker";
import {
  Plus,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
} from "lucide-react";

type FilterType = "all" | "active" | "completed" | "failed" | "paused";
type SortType = "deadline" | "start_new" | "start_old" | "name";

const remainingSec = (t: any) =>
  t.totalDays * 24 * 3600 -
  differenceInSeconds(new Date(), parseISO(t.startDate));

export default function Trials() {
  const { trials } = useTrialStore();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [sort, setSort] = useState<SortType>("deadline");
  const [modalOpen, setModalOpen] = useState(false);
  const [tick, setTick] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  const cardsPerPage = 8; // 4x2

  // Live notification + re-render
  useEffect(() => {
    const interval = window.setInterval(() => {
      checkNotifications; // ✅ to'g'ri chaqirish
      setTick((p) => p + 1);
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const filteredTrials = useMemo(() => {
    const q = search.trim().toLowerCase();

    const base = trials.filter((trial) => {
      const fullName = `${trial.firstName} ${trial.lastName}`.toLowerCase();
      const telegram = (trial.telegram || "").toLowerCase();
      const desc = (trial.description || "").toLowerCase();

      const matchSearch =
        !q || fullName.includes(q) || telegram.includes(q) || desc.includes(q);

      const matchFilter = filter === "all" || trial.status === filter;

      return matchSearch && matchFilter;
    });

    const sorted = [...base].sort((a, b) => {
      if (sort === "deadline")
        return Math.max(remainingSec(a), 0) - Math.max(remainingSec(b), 0);
      if (sort === "start_new") return b.startDate.localeCompare(a.startDate);
      if (sort === "start_old") return a.startDate.localeCompare(b.startDate);

      const an = `${a.firstName} ${a.lastName}`.toLowerCase();
      const bn = `${b.firstName} ${b.lastName}`.toLowerCase();
      return an.localeCompare(bn);
    });

    return sorted;
  }, [trials, search, filter, sort, tick]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredTrials.length / cardsPerPage));
  const indexOfLastCard = currentPage * cardsPerPage;
  const indexOfFirstCard = indexOfLastCard - cardsPerPage;
  const currentCards = filteredTrials.slice(indexOfFirstCard, indexOfLastCard);

  useEffect(() => setCurrentPage(1), [search, filter, sort]);
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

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
          totalPages
        );
    }

    return pages.map((page, index) => (
      <button
        key={index}
        onClick={() => typeof page === "number" && goToPage(page)}
        disabled={page === "..."}
        className={`min-w-[34px] h-8 px-2 rounded-lg flex items-center justify-center text-sm font-medium transition-all ${
          page === currentPage
            ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-md shadow-cyan-500/15"
            : page === "..."
            ? "text-gray-400 dark:text-gray-500 cursor-default"
            : "bg-white/70 dark:bg-gray-800/70 border border-gray-200/70 dark:border-gray-700/60 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200"
        }`}
      >
        {page}
      </button>
    ));
  };

  return (
    <div className="h-[90vh] flex flex-col overflow-hidden border border-gray-200/70 dark:border-gray-800/70 bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900 text-gray-900 dark:text-white">
      {/* Header */}
      <div className="shrink-0 px-4 py-3 border-b border-gray-200/70 dark:border-gray-800/70 bg-white/70 dark:bg-gray-900/50 backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold">Sinovlar</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Qidiruv • Filter • Sort • Boshqaruv
            </p>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="shrink-0 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-3.5 py-2 rounded-lg font-medium inline-flex items-center gap-2 transition-all shadow-lg hover:shadow-cyan-500/20 active:scale-[0.98]"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">Sinov qo‘shish</span>
            <span className="sm:hidden">Qo‘shish</span>
          </button>
        </div>
      </div>

      {/* Toolbar (PILL LAR YO'Q) */}
      <div className="shrink-0 px-4 py-3 border-b border-gray-200/70 dark:border-gray-800/70 bg-gray-50/60 dark:bg-gray-900/35">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
          {/* Left controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            {/* Search */}
            <div className="w-full sm:w-[420px] max-w-full relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2">
                <Search size={18} className="text-gray-400 dark:text-gray-500" />
              </div>
              <input
                className="w-full pl-10 pr-4 py-2 bg-white/90 dark:bg-gray-800/70 border border-gray-300/70 dark:border-gray-700/70 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 dark:focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 dark:focus:ring-cyan-400/20 transition-all"
                placeholder="Ism, telegram yoki tavsif..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {/* Filter */}
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-white/80 dark:bg-gray-800/60 border border-gray-200/70 dark:border-gray-700/60">
                <Filter size={16} className="text-gray-600 dark:text-gray-300" />
              </div>
              <TrialFilters filter={filter} setFilter={setFilter} />
            </div>

            {/* Sort */}
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-white/80 dark:bg-gray-800/60 border border-gray-200/70 dark:border-gray-700/60">
                <ArrowUpDown size={16} className="text-gray-600 dark:text-gray-300" />
              </div>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortType)}
                className="h-10 px-3 rounded-lg bg-white/90 dark:bg-gray-800/70 border border-gray-300/70 dark:border-gray-700/70 text-sm outline-none focus:border-cyan-500 dark:focus:border-cyan-400"
              >
                <option value="deadline">Deadline yaqin</option>
                <option value="start_new">Boshlanish (yangi)</option>
                <option value="start_old">Boshlanish (eski)</option>
                <option value="name">Ism bo‘yicha</option>
              </select>
            </div>
          </div>

          {/* Right meta */}
          <div className="flex items-center justify-between lg:justify-end gap-3">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Topildi:{" "}
              <span className="font-semibold text-gray-900 dark:text-white">
                {filteredTrials.length}
              </span>
              {" "}ta
            </div>

            <button
              onClick={() => {
                setSearch("");
                setFilter("all");
                setSort("deadline");
              }}
              className="h-10 px-3 rounded-lg bg-white/80 dark:bg-gray-800/60 border border-gray-200/70 dark:border-gray-700/60 text-sm text-gray-700 dark:text-gray-200 hover:bg-white dark:hover:bg-gray-800 transition-colors"
              title="Hammasini tozalash"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Cards area */}
      <div className="flex-1 min-h-0 overflow-hidden px-4 py-3 bg-gray-50 dark:bg-gray-900/45">
        {currentCards.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center max-w-md">
              <div className="w-14 h-14 mx-auto mb-3 rounded-xl bg-white/70 dark:bg-gray-800/60 flex items-center justify-center border border-gray-200/70 dark:border-gray-700/60">
                <Search size={24} className="text-gray-400 dark:text-gray-500" />
              </div>
              <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200">
                Hech narsa topilmadi
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {search
                  ? `"${search}" bo‘yicha natija yo‘q`
                  : "Yangi sinov qo‘shib boshlang"}
              </p>
            </div>
          </div>
        ) : (
          <div className=" grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {currentCards.map((trial) => (
              <TrialCard key={trial.id} trial={trial as any} />
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="shrink-0 px-4 py-2 border-t border-gray-200/70 dark:border-gray-800/70 bg-white/75 dark:bg-gray-900/60 backdrop-blur">
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 rounded-lg bg-white/70 dark:bg-gray-800/70 border border-gray-200/70 dark:border-gray-700/70 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              title="Oldingi"
            >
              <ChevronLeft size={18} className="text-gray-700 dark:text-gray-200" />
            </button>

            <div className="flex items-center gap-1">{renderPageNumbers()}</div>

            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg bg-white/70 dark:bg-gray-800/70 border border-gray-200/70 dark:border-gray-700/70 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              title="Keyingi"
            >
              <ChevronRight size={18} className="text-gray-700 dark:text-gray-200" />
            </button>
          </div>
        </div>
      )}

      {modalOpen && <TrialFormModal onClose={() => setModalOpen(false)} />}
    </div>
  );
}
