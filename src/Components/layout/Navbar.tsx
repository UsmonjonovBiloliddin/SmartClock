import {
  Bell,
  User,
  Sun,
  Moon,
  X,
  Clock,
  Calendar,
  AlertCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";

import { useTrialStore } from "../../store/trial.store";
import { useNotificationStore } from "../../store/notification.store";
import type { Trial } from "../../Types/trial";

// ========= helpers =========
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const toISODate = (d: Date) => d.toISOString().split("T")[0];

// local start: timezone muammosiz
const parseISODateLocalStart = (iso: string) => new Date(`${iso}T00:00:00`);

// inclusive: 2026-01-01..2026-01-01 => 1
const diffDaysInclusive = (startISO: string, endISO: string) => {
  const start = parseISODateLocalStart(startISO).getTime();
  const end = parseISODateLocalStart(endISO).getTime();
  const days = Math.floor((end - start) / MS_PER_DAY) + 1;
  return Math.max(0, days);
};

type TrialWithEnd = Trial & { endDate?: string };

type UiNotification = {
  id: string;
  trial: TrialWithEnd;
  type: "urgent" | "upcoming";
  message: string;
  daysLeft: number;
  timestamp: Date;
};

export function Navbar() {
  const { trials } = useTrialStore();
  const { notifications, addNotification, removeNotification, pruneToDate } =
    useNotificationStore();

  const [darkMode, setDarkMode] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const [currentTime, setCurrentTime] = useState(new Date());
  const [dayKey, setDayKey] = useState(() => toISODate(new Date()));

  // ===== Mount: dark mode init =====
  useEffect(() => {
    const savedDarkMode = localStorage.getItem("darkMode");
    const isDarkMode = savedDarkMode ? JSON.parse(savedDarkMode) : true;

    setDarkMode(isDarkMode);
    if (isDarkMode) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, []);

  // ===== clock update =====
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
      setDayKey(toISODate(new Date())); // kun o'zgarsa update bo'ladi
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // ===== build notifications (3,2,1) daily =====
  useEffect(() => {
    const todayISO = dayKey;

    // ✅ faqat bugungi kun notificationlarini qoldiramiz
    pruneToDate(todayISO);

    (trials as TrialWithEnd[]).forEach((trial) => {
      if (trial.status !== "active") return;
      if (!trial.endDate) return; // normalize bo'lmagan trial bo'lsa

      const daysLeft = diffDaysInclusive(todayISO, trial.endDate);

      // ✅ faqat 3..1
      if (daysLeft >= 1 && daysLeft <= 3) {
        const id = `${trial.id}_${todayISO}`; // ✅ har kuni 1 ta
        const userName = `${trial.firstName} ${trial.lastName}`;

        addNotification({
          id,
          trialId: trial.id,
          userName,
          daysLeft,
          dateISO: todayISO,
        });
      }
    });
  }, [trials, dayKey, addNotification, pruneToDate]);

  // ===== Map store notifications -> UI notifications (with message) =====
  const uiNotifications: UiNotification[] = useMemo(() => {
    const todayISO = dayKey;
    const trialMap = new Map<string, TrialWithEnd>();
    (trials as TrialWithEnd[]).forEach((t) => trialMap.set(t.id, t));

    const list: UiNotification[] = [];

    notifications.forEach((n) => {
      const trial = trialMap.get(n.trialId);
      if (!trial) return;

      const type = n.daysLeft === 1 ? "urgent" : "upcoming";

      const message =
        n.daysLeft === 1
          ? `${n.userName} - Sinov 1 kun qoldi (bugun yakunlanadi)!`
          : `${n.userName} - Sinov ${n.daysLeft} kun qoldi`;

      list.push({
        id: n.id,
        trial,
        type,
        message,
        daysLeft: n.daysLeft,
        timestamp: parseISODateLocalStart(todayISO), // shunchaki bugungi timestamp
      });
    });

    // ✅ 1 kun eng yuqorida, keyin 2, keyin 3
    list.sort((a, b) => a.daysLeft - b.daysLeft);
    return list;
  }, [notifications, trials, dayKey]);

  // unreadCount: modal yopiq bo'lsa soni ko'rinsin
  useEffect(() => {
    if (showNotifications) setUnreadCount(0);
    else setUnreadCount(uiNotifications.length);
  }, [showNotifications, uiNotifications.length]);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);

    if (next) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");

    localStorage.setItem("darkMode", JSON.stringify(next));
  };

  const toggleNotifications = () => {
    setShowNotifications((p) => !p);
  };

  const getNotificationIcon = (type: UiNotification["type"]) => {
    if (type === "urgent") return <AlertCircle size={18} className="text-amber-500" />;
    return <Clock size={18} className="text-blue-500" />;
  };

  const getNotificationStyle = (type: UiNotification["type"]) => {
    if (type === "urgent") {
      return {
        bg: "bg-amber-50 dark:bg-amber-900/10",
        border: "border border-amber-200 dark:border-amber-800",
        text: "text-amber-700 dark:text-amber-300",
      };
    }
    return {
      bg: "bg-blue-50 dark:bg-blue-900/10",
      border: "border border-blue-200 dark:border-blue-800",
      text: "text-blue-700 dark:text-blue-300",
    };
  };

  const getTimeAgo = () => {
    // bu yerda real timestamp saqlamayapmiz, shuning uchun "Hozir" qilamiz
    return "Hozir";
  };

  return (
    <header
      className="
        h-[10vh] min-h-[60px]
        bg-white dark:bg-gray-900
        border-b border-gray-200 dark:border-gray-800
        flex items-center justify-between
        px-4 sm:px-6
        transition-colors duration-200
        relative z-50
      "
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-400 dark:from-blue-600 dark:to-cyan-500 rounded-lg flex items-center justify-center shadow-md">
          <Calendar className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-white">
            Trial Tracker
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">
            {format(currentTime, "dd MMMM yyyy, HH:mm")}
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
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 dark:bg-red-600 text-white text-xs font-bold rounded-full flex items-center justify-center border-2 border-white dark:border-gray-900 shadow-sm">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {/* Notification Modal */}
          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-[360px] max-w-[90vw] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl shadow-gray-300/50 dark:shadow-black/30 overflow-hidden z-50">
              {/* Header */}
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
                      {uiNotifications.length} ta xabar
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

            {/* List */}
<div className="max-h-[288px] overflow-y-auto overflow-x-hidden">
  {uiNotifications.length > 0 ? (
    <div className="divide-y divide-gray-100 dark:divide-gray-700">
      {uiNotifications.map((notification, index) => {
        const style = getNotificationStyle(notification.type);
        const rowStyle =
          index % 2 === 0 ? style.bg : "bg-white dark:bg-gray-800";

        return (
          <div
            key={notification.id}
            className={`${rowStyle} ${style.border} px-4 py-3 hover:opacity-90 transition-opacity duration-200 cursor-pointer`}
            onClick={() => {
              console.log("Notification clicked:", notification.trial.id);
            }}
          >
            <div className="flex items-start gap-3 min-w-0">
              {/* Icon */}
              <div className="flex-shrink-0 mt-0.5">
                {getNotificationIcon(notification.type)}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                {/* ✅ 1-qator: Ism+text (1 qator, truncate) + time */}
                <div className="flex items-start justify-between gap-2">
                  <p className={`min-w-0 flex-1 truncate text-sm font-medium ${style.text}`}>
                    {notification.message}
                  </p>

                  <span className="flex-shrink-0 text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                    {getTimeAgo()}
                  </span>
                </div>

                {/* ✅ 2-qator: telegram + daysLeft + OK */}
                <div className="mt-1 flex items-center justify-between gap-2 min-w-0">
                  <span className="min-w-0 flex-1 truncate text-xs text-gray-600 dark:text-gray-300">
                    {notification.trial.telegram
                      ? notification.trial.telegram
                      : "—"}
                  </span>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="flex items-center gap-1">
                      <Clock size={12} className="text-blue-500" />
                      <span className="text-xs font-medium text-blue-600 dark:text-blue-400 whitespace-nowrap">
                        {notification.daysLeft} kun
                      </span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeNotification(notification.id);
                      }}
                      className="px-2 py-1 rounded-md text-xs font-medium bg-cyan-500 hover:bg-cyan-600 text-white transition-colors"
                    >
                      OK
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  ) : (
    <div className="px-4 py-8 text-center">
      <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
        <Bell size={22} className="text-gray-400 dark:text-gray-500" />
      </div>
      <h4 className="text-gray-700 dark:text-gray-300 font-medium mb-2">
        Yangi bildirishnomalar yo'q
      </h4>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        3 kun qolgan sinovlar topilmadi
      </p>
    </div>
  )}
</div>


              {/* Footer */}
              {uiNotifications.length > 0 && (
                <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                  <button
                    onClick={() => setShowNotifications(false)}
                    className="w-full py-2 text-center text-sm font-medium text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors duration-200"
                  >
                    Yopish →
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
