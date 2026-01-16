import { Bell, Search, User, Sun, Moon, X, Clock, AlertCircle, CheckCircle, Calendar } from "lucide-react";
import { useState, useEffect } from "react";
import { differenceInDays, parseISO, format } from "date-fns";
import { useTrialStore } from "../../store/trial.store";
import type { Trial } from "../../Types/trial";

export function Navbar() {
  const { trials } = useTrialStore();
  const [darkMode, setDarkMode] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Array<{
    id: string;
    trial: Trial;
    type: 'urgent' | 'upcoming' | 'completed' | 'today';
    message: string;
    time: string;
    daysLeft: number;
    timestamp: Date;
  }>>([]);
  
  const [unreadCount, setUnreadCount] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Component mount bo'lganda dark mode'ni o'rnatish
  useEffect(() => {
    const savedDarkMode = localStorage.getItem("darkMode");
    const isDarkMode = savedDarkMode ? JSON.parse(savedDarkMode) : true;
    
    setDarkMode(isDarkMode);
    
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  // Hozirgi vaqtni yangilash
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Har daqiqa yangilash
    
    return () => clearInterval(interval);
  }, []);

  // Bildirishnomalarni hisoblash
  useEffect(() => {
    const calculateNotifications = () => {
      const now = new Date();
      const newNotifications: typeof notifications = [];
      
      trials.forEach(trial => {
        const startDate = parseISO(trial.startDate);
        const daysPassed = differenceInDays(now, startDate);
        const daysLeft = trial.totalDays - daysPassed;
        
        if (trial.status === "active") {
          if (daysLeft <= 0) {
            // Vaqti tugagan (BUGUN)
            newNotifications.push({
              id: trial.id + '_urgent_today',
              trial,
              type: 'today',
              message: `${trial.firstName} ${trial.lastName} - Bugun sinov yakunlanishi kerak!`,
              time: format(currentTime, 'HH:mm'),
              daysLeft: 0,
              timestamp: new Date()
            });
          } 
          else if (daysLeft === 1) {
            // Ertaga tugaydigan
            newNotifications.push({
              id: trial.id + '_urgent',
              trial,
              type: 'urgent',
              message: `${trial.firstName} ${trial.lastName} - Sinov ertaga tugaydi!`,
              time: format(currentTime, 'HH:mm'),
              daysLeft: 1,
              timestamp: new Date()
            });
          }
          else if (daysLeft <= 3) {
            // 3 kundan kam qolgan
            newNotifications.push({
              id: trial.id + '_upcoming',
              trial,
              type: 'upcoming',
              message: `${trial.firstName} ${trial.lastName} - Sinov ${daysLeft} kundan keyin tugaydi`,
              time: format(currentTime, 'HH:mm'),
              daysLeft,
              timestamp: new Date()
            });
          }
        } 
        else if (trial.status === "completed") {
          // Yangi bajarilgan sinovlar (oxirgi 3 soat)
          const hoursSince = (now.getTime() - startDate.getTime()) / (1000 * 60 * 60);
          if (hoursSince <= 3) {
            newNotifications.push({
              id: trial.id + '_completed',
              trial,
              type: 'completed',
              message: `${trial.firstName} ${trial.lastName} - Sinov muvaffaqiyatli yakunlandi ✅`,
              time: format(currentTime, 'HH:mm'),
              daysLeft: 0,
              timestamp: startDate
            });
          }
        }
      });

      // Eng yangilari birinchi (vaqti urgentlar oldinda)
      newNotifications.sort((a, b) => {
        if (a.type === 'today' && b.type !== 'today') return -1;
        if (b.type === 'today' && a.type !== 'today') return 1;
        if (a.type === 'urgent' && b.type !== 'urgent') return -1;
        if (b.type === 'urgent' && a.type !== 'urgent') return 1;
        return b.timestamp.getTime() - a.timestamp.getTime();
      });
      
      // Faqat oxirgi 8 ta bildirishnoma
      const limitedNotifications = newNotifications.slice(0, 8);
      setNotifications(limitedNotifications);
      
      // Yangi (oxirgi 10 daqiqa ichidagi) bildirishnomalarni hisoblash
      const tenMinutesAgo = new Date(now.getTime() - 10 * 60 * 1000);
      const newUnreadCount = limitedNotifications.filter(
        n => n.timestamp > tenMinutesAgo
      ).length;
      setUnreadCount(newUnreadCount);
    };

    calculateNotifications();
    
    // Har 30 soniyada yangilash
    const interval = setInterval(calculateNotifications, 30000);
    return () => clearInterval(interval);
  }, [trials, currentTime]);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    
    if (newDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    
    localStorage.setItem("darkMode", JSON.stringify(newDarkMode));
  };

  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications) {
      // Modal ochilganda barchasini o'qilgan deb belgilash
      setTimeout(() => setUnreadCount(0), 100);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'today':
        return <AlertCircle size={18} className="text-red-500" />;
      case 'urgent':
        return <AlertCircle size={18} className="text-amber-500" />;
      case 'upcoming':
        return <Clock size={18} className="text-blue-500" />;
      case 'completed':
        return <CheckCircle size={18} className="text-green-500" />;
      default:
        return <Bell size={18} className="text-gray-500" />;
    }
  };

  const getNotificationStyle = (type: string) => {
    switch (type) {
      case 'today':
        return {
          bg: 'bg-red-50 dark:bg-red-900/10',
          border: 'border border-red-200 dark:border-red-800',
          text: 'text-red-700 dark:text-red-300'
        };
      case 'urgent':
        return {
          bg: 'bg-amber-50 dark:bg-amber-900/10',
          border: 'border border-amber-200 dark:border-amber-800',
          text: 'text-amber-700 dark:text-amber-300'
        };
      case 'upcoming':
        return {
          bg: 'bg-blue-50 dark:bg-blue-900/10',
          border: 'border border-blue-200 dark:border-blue-800',
          text: 'text-blue-700 dark:text-blue-300'
        };
      case 'completed':
        return {
          bg: 'bg-green-50 dark:bg-green-900/10',
          border: 'border border-green-200 dark:border-green-800',
          text: 'text-green-700 dark:text-green-300'
        };
      default:
        return {
          bg: 'bg-gray-50 dark:bg-gray-900/10',
          border: 'border border-gray-200 dark:border-gray-800',
          text: 'text-gray-700 dark:text-gray-300'
        };
    }
  };

  const getTimeAgo = (timestamp: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - timestamp.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    
    if (diffMins < 1) return 'Hozir';
    if (diffMins < 60) return `${diffMins} min oldin`;
    if (diffHours < 24) return `${diffHours} soat oldin`;
    return format(timestamp, 'dd.MM HH:mm');
  };

  return (
    <header className="
      h-[10vh] min-h-[60px]
      bg-white dark:bg-gray-900
      border-b border-gray-200 dark:border-gray-800
      flex items-center justify-between
      px-4 sm:px-6
      transition-colors duration-200
      relative z-50
    ">
      
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-400 dark:from-blue-600 dark:to-cyan-500 rounded-lg flex items-center justify-center shadow-md">
          <Calendar className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-white">Trial Tracker</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">
            {format(currentTime, 'dd MMMM yyyy, HH:mm')}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 active:scale-95"
          title={darkMode ? "Yorug' rejimga o'tish" : "Qorong'i rejimga o'tish"}
        >
          {darkMode ? (
            <Sun className="w-5 h-5 text-amber-500" />
          ) : (
            <Moon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          )}
        </button>

        {/* Notification Bell */}
        <div className="relative">
          <button 
            onClick={toggleNotifications}
            className="p-2 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 active:scale-95 relative group"
          >
            <Bell className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors" />
            {unreadCount > 0 && (
              <>
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 dark:bg-red-600 text-white text-xs font-bold rounded-full flex items-center justify-center border-2 border-white dark:border-gray-900 shadow-sm">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              </>
            )}
          </button>

          {/* Notification Modal - Ikki qator */}
          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-[360px] max-w-[90vw] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl shadow-gray-300/50 dark:shadow-black/30 overflow-hidden z-50">
              {/* Modal Header */}
              <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-cyan-100 dark:bg-cyan-900/30 rounded-lg">
                    <Bell size={18} className="text-cyan-600 dark:text-cyan-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      Bildirishnomalar
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {notifications.length} ta xabar
                    </p>
                  </div>
                </div>
                <button
                  onClick={toggleNotifications}
                  className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200"
                >
                  <X size={18} className="text-gray-500 dark:text-gray-400" />
                </button>
              </div>

              {/* Notification List - Ikki qator */}
              <div className="max-h-[400px] overflow-y-auto">
                {notifications.length > 0 ? (
                  <div className="divide-y divide-gray-100 dark:divide-gray-700">
                    {notifications.map((notification, index) => {
                      const style = getNotificationStyle(notification.type);
                      
                      // Har ikkinchi elementda orqa fon o'zgarishi
                      const rowStyle = index % 2 === 0 
                        ? style.bg 
                        : 'bg-white dark:bg-gray-800';
                      
                      return (
                        <div 
                          key={notification.id}
                          className={`${rowStyle} ${style.border} px-4 py-3 hover:opacity-90 transition-opacity duration-200 cursor-pointer`}
                          onClick={() => {
                            // Bu yerda trial detailiga o'tish mumkin
                            console.log('Notification clicked:', notification.trial.id);
                          }}
                        >
                          <div className="flex items-start gap-3">
                            {/* Notification Icon */}
                            <div className="flex-shrink-0 mt-0.5">
                              {getNotificationIcon(notification.type)}
                            </div>

                            {/* Notification Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-start mb-1">
                                <p className={`text-sm font-medium ${style.text}`}>
                                  {notification.message}
                                </p>
                                <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                  {getTimeAgo(notification.timestamp)}
                                </span>
                              </div>
                              
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-gray-600 dark:text-gray-300">
                                  @{notification.trial.telegram}
                                </span>
                                {notification.type === 'upcoming' && notification.daysLeft > 0 && (
                                  <div className="flex items-center gap-1">
                                    <Clock size={12} className="text-blue-500" />
                                    <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                                      {notification.daysLeft} kun
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* Empty State */
                  <div className="px-4 py-8 text-center">
                    <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                      <Bell size={22} className="text-gray-400 dark:text-gray-500" />
                    </div>
                    <h4 className="text-gray-700 dark:text-gray-300 font-medium mb-2">
                      Yangi bildirishnomalar yo'q
                    </h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Barcha sinovlar rejada davom etmoqda
                    </p>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              {notifications.length > 0 && (
                <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                  <button className="w-full py-2 text-center text-sm font-medium text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors duration-200">
                    Barcha bildirishnomalarni ko'rish →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <button className="p-2 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 active:scale-95">
          <User className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
      </div>
    </header>
  );
}