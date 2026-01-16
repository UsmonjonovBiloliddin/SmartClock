import { useEffect, useState, useMemo } from "react";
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
} from "lucide-react";

export default function Trials() {
  const { trials } = useTrialStore();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<
    "all" | "active" | "completed" | "failed" | "paused"
  >("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [update, setUpdate] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  // Har doim 8 ta card
  const cardsPerPage = 8;

  // Live notification + re-render har 1 sekund
  useEffect(() => {
    const interval = setInterval(() => {
      checkNotifications;
      setUpdate((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Filter + search
  const filteredTrials = useMemo(() => {
    let result = trials.filter((trial) => {
      const fullName = `${trial.firstName} ${trial.lastName}`.toLowerCase();
      const telegram = trial.telegram?.toLowerCase() || "";
      const matchSearch =
        fullName.includes(search.toLowerCase()) ||
        telegram.includes(search.toLowerCase()) ||
        trial.description?.toLowerCase().includes(search.toLowerCase());
      const matchFilter = filter === "all" || trial.status === filter;
      return matchSearch && matchFilter;
    });

    // Sort by remaining time (qolgan vaqt kamayish tartibida)
    return result.sort((a, b) => {
      const aRemaining =
        a.totalDays * 24 * 3600 -
        differenceInSeconds(new Date(), parseISO(a.startDate));
      const bRemaining =
        b.totalDays * 24 * 3600 -
        differenceInSeconds(new Date(), parseISO(b.startDate));
      return aRemaining - bRemaining;
    });
  }, [trials, search, filter, update]);

  // Pagination calculations
  const totalPages = Math.max(
    1,
    Math.ceil(filteredTrials.length / cardsPerPage)
  );
  const indexOfLastCard = currentPage * cardsPerPage;
  const indexOfFirstCard = indexOfLastCard - cardsPerPage;
  const currentCards = filteredTrials.slice(indexOfFirstCard, indexOfLastCard);

  // Reset to first page when search/filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, filter]);

  // Auto adjust current page if out of bounds
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  // Statistics with status icons

  // Pagination controls
  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Render page numbers
  const renderPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, "...", totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, "...", totalPages - 2, totalPages - 1, totalPages);
      } else {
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
    <div className="h-[90vh]  flex flex-col bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900 text-gray-900 dark:text-white overflow-hidden">
      {/* Header Section */}
      <div className="px-4 py-4 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Sinov boshqaruvi
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setModalOpen(true)}
              className="bg-gradient-to-r cursor-pointer from-cyan-500 to-blue-500 dark:from-cyan-600 dark:to-blue-600 hover:from-cyan-600 hover:to-blue-600 dark:hover:from-cyan-700 dark:hover:to-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all shadow-lg hover:shadow-cyan-500/20"
            >
              <Plus size={20} />
              <span>Sinov qo'shish</span>
            </button>
          </div>
        </div>
      </div>

      {/* Search and Filter Section */}
      <div className="px-4 py-4 bg-gray-50/50 dark:bg-gray-900/30 border-b border-gray-200 dark:border-gray-800">
        <div className="flex gap-6  items-center">
          {/* Search Input */}
          <div className="flex w-[50%] relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
              <Search size={18} className="text-gray-400 dark:text-gray-500" />
            </div>
            <input
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 dark:focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 dark:focus:ring-cyan-400/20 transition-all"
              placeholder="Search by name, telegram, or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Filter Section */}
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-gray-500 dark:text-gray-400" />
            <TrialFilters filter={filter} setFilter={setFilter} />
          </div>
        </div>
      </div>

      {/* Cards Container - 8 ta card (4x2) */}
      <div className="flex-1 overflow-y-auto px-4 py-6 bg-gray-50 dark:bg-gray-900/50">
        {currentCards.length === 0 ? (
          <div className="h-full flex items-center justify-center min-h-[300px]">
            <div className="text-center max-w-md">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center border border-gray-200 dark:border-gray-700">
                <Search
                  size={32}
                  className="text-gray-400 dark:text-gray-500"
                />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
                No trials found
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                {search
                  ? `No trials match "${search}"`
                  : "Start by adding your first trial"}
              </p>
              {!search && (
                <button
                  onClick={() => setModalOpen(true)}
                  className="mt-6 bg-gradient-to-r from-cyan-500 to-blue-500 dark:from-cyan-600 dark:to-blue-600 hover:from-cyan-600 hover:to-blue-600 dark:hover:from-cyan-700 dark:hover:to-blue-700 text-white px-6 py-2.5 rounded-lg font-medium inline-flex items-center gap-2 transition-all shadow-lg hover:shadow-cyan-500/20"
                >
                  <Plus size={18} />
                  Create First Trial
                </button>
              )}
            </div>
          </div>
        ) : (
          // 8 ta card grid - 4 columns, 2 rows
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {currentCards.map((trial) => (
              <TrialCard key={trial.id} trial={trial} />
            ))}
          </div>
        )}
      </div>

      {/* Pagination Section - Fixed at bottom */}
      {totalPages > 1 && (
        <div className="px-4 py-4 border-t border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <div className="flex items-center justify-center gap-3">
            <div className="flex items-center gap-2">
              {/* Previous Page */}
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:bg-gray-50 dark:disabled:bg-gray-900 disabled:text-gray-400 dark:disabled:text-gray-600 disabled:cursor-not-allowed rounded-lg transition-colors border border-gray-300 dark:border-gray-700"
                title="Previous Page"
              >
                <ChevronLeft
                  size={18}
                  className="text-gray-700 dark:text-gray-300"
                />
              </button>

              {/* Page Numbers */}
              <div className="flex items-center gap-1 mx-2">
                {renderPageNumbers()}
              </div>

              {/* Next Page */}
              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:bg-gray-50 dark:disabled:bg-gray-900 disabled:text-gray-400 dark:disabled:text-gray-600 disabled:cursor-not-allowed rounded-lg transition-colors border border-gray-300 dark:border-gray-700"
                title="Next Page"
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

      {/* Modal for adding new trial */}
      {modalOpen && <TrialFormModal onClose={() => setModalOpen(false)} />}
    </div>
  );
}
