import { TrialCard } from "../Components/Trials/TrialCard";
import { useTrialStore } from "../store/trial.store";
import { 
  CheckCircle, 
  Trophy, 
  Award, 
  Calendar, 
  TrendingUp, 
  CheckSquare, 
  Clock, 
  ChevronLeft,
  ChevronRight,
  Search,
  X
} from "lucide-react";
import { useState, useMemo, useEffect } from "react";

// Define Trial interface that matches both store and TrialCard
export interface Trial {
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

// Define sort options type
type SortOption = 'date' | 'duration' | 'name';
type ViewMode = 'grid' | 'list';

// Define stats interface
interface Stats {
  total: number;
  totalDuration: number;
  avgDuration: number;
  thisMonth: number;
}

export default function Completed() {
  const { trials } = useTrialStore();
  const [sortBy, setSortBy] = useState<SortOption>('date');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const cardsPerPage = 8;

  // Helper function to get effective end date
  const getEffectiveDate = (trial: Trial): Date => {
    if (trial.endDate) {
      return new Date(trial.endDate);
    }
    const endDate = new Date(trial.startDate);
    endDate.setDate(endDate.getDate() + trial.totalDays);
    return endDate;
  };

  // Filter and sort completed trials
  const completedTrials = useMemo(() => {
    // Filter only completed trials
    let filtered = trials.filter((trial: Trial) => trial.status === "completed");
    
    // Apply search filter if query exists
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
    
    // Sort trials based on selected option
    return [...filtered].sort((a: Trial, b: Trial) => {
      switch(sortBy) {
        case 'date': {
          const dateA = getEffectiveDate(a).getTime();
          const dateB = getEffectiveDate(b).getTime();
          return dateB - dateA; // Newest first
        }
        case 'duration':
          return b.totalDays - a.totalDays; // Longest first
        case 'name':
          return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
        default:
          return 0;
      }
    });
  }, [trials, sortBy, searchQuery]);

  // Calculate pagination
  const totalPages = Math.max(1, Math.ceil(completedTrials.length / cardsPerPage));
  const indexOfLastCard = currentPage * cardsPerPage;
  const indexOfFirstCard = indexOfLastCard - cardsPerPage;
  const currentCards = completedTrials.slice(indexOfFirstCard, indexOfLastCard);

  // Reset to page 1 when search or sort changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, sortBy]);

  // Adjust current page if out of bounds
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  // Calculate statistics
  const stats: Stats = useMemo(() => {
    const total = completedTrials.length;
    const totalDuration = completedTrials.reduce((sum: number, trial: Trial) => sum + trial.totalDays, 0);
    const avgDuration = total > 0 ? Math.round(totalDuration / total) : 0;
    
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const thisMonth = completedTrials.filter((trial: Trial) => {
      const date = getEffectiveDate(trial);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    }).length;

    return { total, totalDuration, avgDuration, thisMonth };
  }, [completedTrials]);

  // Pagination controls
  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Render pagination numbers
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
            ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-md"
            : page === "..."
            ? "text-gray-400 dark:text-gray-500 cursor-default"
            : "bg-white dark:bg-gray-800 hover:bg-green-50 dark:hover:bg-emerald-900/30 text-gray-700 dark:text-gray-300 hover:text-green-700 dark:hover:text-emerald-300 border border-gray-200 dark:border-gray-700"
        }`}
      >
        {page}
      </button>
    ));
  };

  // Handle search input clear
  const handleClearSearch = () => setSearchQuery("");

  return (
    <div className="h-[90vh] flex flex-col bg-gradient-to-b from-emerald-50/30 to-green-50/20 dark:from-gray-950 dark:to-gray-900">
      {/* Header Section */}
      <div className="px-4 md:px-6 py-4 border-b border-green-100 dark:border-emerald-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 shadow-lg">
              <Trophy className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                Yakunlangan Sinovlar
              </h1>
              <p className="text-sm text-green-600 dark:text-green-400">
                {completedTrials.length} ta muvaffaqiyatli sinov
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-green-100 dark:border-emerald-800 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="text-green-500 dark:text-green-400" size={18} />
              <span className="text-xs font-medium text-green-700 dark:text-green-300">Jami</span>
            </div>
            <div className="text-xl font-bold text-gray-900 dark:text-white">
              {stats.total}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-emerald-100 dark:border-emerald-800 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="text-emerald-500 dark:text-emerald-400" size={18} />
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">O'rtacha</span>
            </div>
            <div className="text-xl font-bold text-gray-900 dark:text-white">
              {stats.avgDuration}
              <span className="text-xs font-normal text-gray-500 dark:text-gray-400 ml-1">kun</span>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-blue-100 dark:border-blue-800 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="text-blue-500 dark:text-blue-400" size={18} />
              <span className="text-xs font-medium text-blue-700 dark:text-blue-300">Bu oy</span>
            </div>
            <div className="text-xl font-bold text-gray-900 dark:text-white">
              {stats.thisMonth}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-purple-100 dark:border-purple-800 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="text-purple-500 dark:text-purple-400" size={18} />
              <span className="text-xs font-medium text-purple-700 dark:text-purple-300">Umumiy</span>
            </div>
            <div className="text-xl font-bold text-gray-900 dark:text-white">
              {stats.totalDuration}
              <span className="text-xs font-normal text-gray-500 dark:text-gray-400 ml-1">kun</span>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Controls Section */}
      <div className="px-4 md:px-6 py-5 border-b border-green-100 dark:border-emerald-800 bg-white/50 dark:bg-gray-900/50">
        <div className="flex gap-5">
          {/* Search Input */}
          <div className="flex  w-[50%] ">
            <div className=" relative w-full ">
              <input
                type="text"
                placeholder="Ism, telegram yoki tavsif bo'yicha qidirish..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full  w-[60%] pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-green-200 dark:border-emerald-700 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/20 dark:focus:ring-emerald-500/20 focus:border-green-500 dark:focus:border-emerald-500"
              />
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                <Search className="w-4 h-4 text-green-500 dark:text-green-400" />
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
        {completedTrials.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center">
            <div className="w-20 h-20 mb-4 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 dark:from-emerald-900/30 dark:to-green-900/30 flex items-center justify-center border-2 border-green-200 dark:border-emerald-800">
              <CheckSquare className="text-green-500 dark:text-green-400" size={32} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              {searchQuery ? "Qidiruv natijasi topilmadi" : "Hali yakunlangan sinovlar yo'q"}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm text-center max-w-sm mb-4">
              {searchQuery 
                ? `"${searchQuery}" uchun yakunlangan sinov topilmadi`
                : "Faol sinovlaringizni muvaffaqiyatli yakunlang va ular shu yerda ko'rinadi."}
            </p>
            {searchQuery && (
              <button
                onClick={handleClearSearch}
                className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-colors"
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
                <Award className="text-green-600 dark:text-green-400" size={18} />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {completedTrials.length} ta sinov ({indexOfFirstCard + 1}-{Math.min(indexOfLastCard, completedTrials.length)} ko'rsatilmoqda)
                </span>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Sahifa {currentPage}/{totalPages}
              </span>
            </div>

            {/* Trials Grid/List */}
            <div className={
              viewMode === 'grid' 
                ? "grid grid-cols-1  sm:grid-cols-2 lg:grid-cols-4 gap-3"
                : "space-y-3"
            }>
              {currentCards.map((trial: Trial) => (
                <div 
                  key={trial.id} 
                  className={
                    viewMode === 'grid' 
                      ? "transform transition-all mt-3 duration-200 hover:scale-[1.01]"
                      : ""
                  }
                >
                  <TrialCard trial={trial} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Pagination Section */}
      {completedTrials.length > 0 && totalPages > 1 && (
        <div className="px-4 md:px-6 py-3 border-t border-green-100 dark:border-emerald-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs  text-gray-500 dark:text-gray-400">
              {completedTrials.length} ta sinovdan {indexOfFirstCard + 1}-{Math.min(indexOfLastCard, completedTrials.length)} ko'rsatilmoqda
            </div>
            
            <div className="flex items-center gap-2">
              {/* Previous Page */}
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1.5 bg-white dark:bg-gray-800 hover:bg-green-50 dark:hover:bg-emerald-900/30 disabled:bg-gray-100 dark:disabled:bg-gray-900 disabled:text-gray-400 dark:disabled:text-gray-600 disabled:cursor-not-allowed rounded-md transition-colors border border-gray-200 dark:border-gray-700"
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
                className="p-1.5 bg-white dark:bg-gray-800 hover:bg-green-50 dark:hover:bg-emerald-900/30 disabled:bg-gray-100 dark:disabled:bg-gray-900 disabled:text-gray-400 dark:disabled:text-gray-600 disabled:cursor-not-allowed rounded-md transition-colors border border-gray-200 dark:border-gray-700"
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