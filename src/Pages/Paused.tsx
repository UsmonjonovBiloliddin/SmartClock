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
  Zap
} from "lucide-react";
import { useState, useMemo, useEffect } from "react";

interface Trial {
  id: string;
  firstName: string;
  lastName: string;
  status: "active" | "completed" | "failed" | "paused";
  startDate: string;
  endDate?: string;
  totalDays: number;
  telegram?: string;
  description?: string;
  progress?: number;
}

type SortOption = 'date' | 'duration' | 'name';
type ViewMode = 'grid' | 'list';

interface Stats {
  total: number;
  avgPauseDuration: number;
  thisMonth: number;
  longestPause: number;
}

export default function Paused() {
  const { trials } = useTrialStore();
  const [sortBy, setSortBy] = useState<SortOption>('date');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const cardsPerPage = 8;

  const getEffectiveDate = (trial: Trial): Date => {
    if (trial.endDate) {
      return new Date(trial.endDate);
    }
    const endDate = new Date(trial.startDate);
    endDate.setDate(endDate.getDate() + trial.totalDays);
    return endDate;
  };

  const pausedTrials = useMemo(() => {
    let filtered = trials.filter((trial: Trial) => trial.status === "paused");
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((trial: Trial) => {
        const fullName = `${trial.firstName} ${trial.lastName}`.toLowerCase();
        const telegram = trial.telegram?.toLowerCase() || "";
        const description = trial.description?.toLowerCase() || "";
        
        return (
          fullName.includes(query) || 
          telegram.includes(query) || 
          description.includes(query)
        );
      });
    }
    
    return [...filtered].sort((a: Trial, b: Trial) => {
      switch(sortBy) {
        case 'date': {
          const dateA = getEffectiveDate(a).getTime();
          const dateB = getEffectiveDate(b).getTime();
          return dateB - dateA;
        }
        case 'duration':
          return b.totalDays - a.totalDays;
        case 'name':
          return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
        default:
          return 0;
      }
    });
  }, [trials, sortBy, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(pausedTrials.length / cardsPerPage));
  const indexOfLastCard = currentPage * cardsPerPage;
  const indexOfFirstCard = indexOfLastCard - cardsPerPage;
  const currentCards = pausedTrials.slice(indexOfFirstCard, indexOfLastCard);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, sortBy]);

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const stats: Stats = useMemo(() => {
    const total = pausedTrials.length;
    const totalDuration = pausedTrials.reduce((sum: number, trial: Trial) => sum + trial.totalDays, 0);
    const avgPauseDuration = total > 0 ? Math.round(totalDuration / total) : 0;
    
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    
    const thisMonth = pausedTrials.filter((trial: Trial) => {
      const date = getEffectiveDate(trial);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    }).length;

    const longestPause = pausedTrials.length > 0 
      ? Math.max(...pausedTrials.map(t => t.totalDays))
      : 0;

    return { 
      total, 
      avgPauseDuration, 
      thisMonth,
      longestPause
    };
  }, [pausedTrials]);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const renderPageNumbers = () => {
    const pages: (number | string)[] = [];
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
        className={`min-w-[32px] h-8 px-2 rounded-md flex items-center justify-center text-xs font-medium transition-all ${
          page === currentPage
            ? "bg-gradient-to-r from-purple-500 to-violet-500 text-white shadow-md"
            : page === "..."
            ? "text-gray-400 dark:text-gray-500 cursor-default"
            : "bg-white dark:bg-gray-800 hover:bg-purple-50 dark:hover:bg-purple-900/30 text-gray-700 dark:text-gray-300 hover:text-purple-700 dark:hover:text-violet-300 border border-gray-200 dark:border-gray-700"
        }`}
      >
        {page}
      </button>
    ));
  };

  const handleClearSearch = () => setSearchQuery("");

  return (
    <div className="h-[90vh] flex flex-col bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900">
      {/* Header Section */}
      <div className="px-4 md:px-6 py-4 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-purple-500 to-violet-500 shadow-lg">
              <PauseCircle className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                To'xtatilgan Sinovlar
              </h1>
              <p className="text-sm text-purple-600 dark:text-violet-400">
                {pausedTrials.length} ta vaqtincha to'xtatilgan sinov
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards - Purple/Violet Theme */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-purple-100 dark:border-purple-800 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Pause className="text-purple-500 dark:text-purple-400" size={18} />
              <span className="text-xs font-medium text-purple-700 dark:text-purple-300">Jami</span>
            </div>
            <div className="text-xl font-bold text-gray-900 dark:text-white">
              {stats.total}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-violet-100 dark:border-violet-800 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="text-violet-500 dark:text-violet-400" size={18} />
              <span className="text-xs font-medium text-violet-700 dark:text-violet-300">O'rtacha</span>
            </div>
            <div className="text-xl font-bold text-gray-900 dark:text-white">
              {stats.avgPauseDuration}
              <span className="text-xs font-normal text-gray-500 dark:text-gray-400 ml-1">kun</span>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-indigo-100 dark:border-indigo-800 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="text-indigo-500 dark:text-indigo-400" size={18} />
              <span className="text-xs font-medium text-indigo-700 dark:text-indigo-300">Bu oy</span>
            </div>
            <div className="text-xl font-bold text-gray-900 dark:text-white">
              {stats.thisMonth}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-fuchsia-100 dark:border-fuchsia-800 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Hourglass className="text-fuchsia-500 dark:text-fuchsia-400" size={18} />
              <span className="text-xs font-medium text-fuchsia-700 dark:text-fuchsia-300">Eng uzun</span>
            </div>
            <div className="text-xl font-bold text-gray-900 dark:text-white">
              {stats.longestPause}
              <span className="text-xs font-normal text-gray-500 dark:text-gray-400 ml-1">kun</span>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Controls Section */}
      <div className="px-4 md:px-6 py-5 border-b border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50">
        <div className="flex gap-5 items-center">
          {/* Search Input */}
          <div className="flex w-[50%]">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Ism, telegram yoki tavsif bo'yicha qidirish..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:focus:ring-purple-500/20 focus:border-purple-500 dark:focus:border-purple-500"
              />
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                <Search className="w-4 h-4 text-purple-500 dark:text-purple-400" />
              </div>
              {searchQuery && (
                <button
                  onClick={handleClearSearch}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
                >
                  <X size={14} className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300" />
                </button>
              )}
            </div>
          </div>

          
        </div>
      </div>

      {/* Main Content - Scrollable */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4">
        {/* Empty State */}
        {pausedTrials.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center">
            <div className="w-20 h-20 mb-4 rounded-full bg-gradient-to-br from-purple-100 to-violet-100 dark:from-purple-900/30 dark:to-violet-900/30 flex items-center justify-center border-2 border-purple-200 dark:border-purple-800">
              <Zap className="text-purple-500 dark:text-purple-400" size={32} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              {searchQuery ? "Qidiruv natijasi topilmadi" : "To'xtatilgan sinovlar yo'q"}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm text-center max-w-sm mb-4">
              {searchQuery 
                ? `"${searchQuery}" uchun to'xtatilgan sinov topilmadi`
                : "Barcha sinovlar faol yoki yakunlangan holatda."}
            </p>
            {searchQuery && (
              <button
                onClick={handleClearSearch}
                className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Barcha sinovlarni ko'rish
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Header with count */}
            <div className="flex items-center mt-2 justify-between">
              <div className="flex items-center gap-2">
                <RefreshCw className="text-purple-600 dark:text-purple-400" size={18} />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {pausedTrials.length} ta sinov ({indexOfFirstCard + 1}-{Math.min(indexOfLastCard, pausedTrials.length)} ko'rsatilmoqda)
                </span>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Sahifa {currentPage}/{totalPages}
              </span>
            </div>

            {/* Trials Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {currentCards.map((trial: Trial) => (
                <div 
                  key={trial.id} 
                  className="transform transition-all mt-3 duration-200 hover:scale-[1.01]"
                >
                  <TrialCard trial={trial} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Pagination Section */}
      {pausedTrials.length > 0 && totalPages > 1 && (
        <div className="px-4 md:px-6 py-3 border-t border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {pausedTrials.length} ta sinovdan {indexOfFirstCard + 1}-{Math.min(indexOfLastCard, pausedTrials.length)} ko'rsatilmoqda
            </div>
            
            <div className="flex items-center gap-2">
              {/* Previous Page */}
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1.5 bg-white dark:bg-gray-800 hover:bg-purple-50 dark:hover:bg-purple-900/30 disabled:bg-gray-100 dark:disabled:bg-gray-900 disabled:text-gray-400 dark:disabled:text-gray-600 disabled:cursor-not-allowed rounded-md transition-colors border border-gray-200 dark:border-gray-700"
                title="Oldingi sahifa"
                aria-label="Oldingi sahifa"
              >
                <ChevronLeft size={16} className="text-gray-600 dark:text-gray-400" />
              </button>

              {/* Page Numbers */}
              <div className="flex items-center gap-1">
                {renderPageNumbers()}
              </div>

              {/* Next Page */}
              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-1.5 bg-white dark:bg-gray-800 hover:bg-purple-50 dark:hover:bg-purple-900/30 disabled:bg-gray-100 dark:disabled:bg-gray-900 disabled:text-gray-400 dark:disabled:text-gray-600 disabled:cursor-not-allowed rounded-md transition-colors border border-gray-200 dark:border-gray-700"
                title="Keyingi sahifa"
                aria-label="Keyingi sahifa"
              >
                <ChevronRight size={16} className="text-gray-600 dark:text-gray-400" />
              </button>
            </div>

            <div className="text-xs text-gray-500 dark:text-gray-400">
              Har sahifada {cardsPerPage} ta sinov
            </div>
          </div>
        </div>
      )}
    </div>
  );
}