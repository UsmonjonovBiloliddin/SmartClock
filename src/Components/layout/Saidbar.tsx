import { NavLink } from "react-router-dom";
import {
  Home,
  ListChecks,
  CheckCircle,
  XCircle,
  PauseCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";

const links = [
  { to: "/", label: "Bosh sahifa", icon: Home },
  { to: "/trials", label: "Sinovlar", icon: ListChecks },
  { to: "/completed", label: "Bajarilgan", icon: CheckCircle },
  { to: "/failed", label: "Bajarilmagan", icon: XCircle },
  { to: "/paused", label: "To'xtatilgan", icon: PauseCircle },
];

export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  return (
    <aside className={`
      bg-white dark:bg-gray-900 
      text-gray-800 dark:text-gray-200 
      h-screen flex flex-col 
      transition-all duration-300 
      shadow-xl dark:shadow-gray-900/30 
      border-r border-gray-100 dark:border-gray-800
      ${isCollapsed ? 'w-16' : 'w-64'}
    `}>
      {/* Header with toggle button */}
      <div className="h-[10vh] flex items-center px-2 border-b border-gray-100 dark:border-gray-800">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="
            w-10 h-10 rounded-lg 
            hover:bg-gray-100 dark:hover:bg-gray-800 
            flex items-center justify-center 
            transition-colors duration-200
            group
          "
          aria-label={isCollapsed ? "Sidebarni kengaytirish" : "Sidebarni yig'ish"}
        >
          {isCollapsed ? (
            <ChevronRight 
              size={20} 
              className="
                text-gray-500 dark:text-gray-400
                group-hover:text-gray-800 dark:group-hover:text-gray-200 
                transition-colors
              " 
            />
          ) : (
            <ChevronLeft 
              size={20} 
              className="
                text-gray-500 dark:text-gray-400
                group-hover:text-gray-800 dark:group-hover:text-gray-200 
                transition-colors
              " 
            />
          )}
        </button>
        
        {/* Logo - only visible when expanded */}
        {!isCollapsed && (
          <div className="ml-3 flex items-center gap-2">
            <div className="
              w-8 h-8 
              bg-gradient-to-br from-blue-500 to-cyan-400 
              dark:from-blue-600 dark:to-cyan-500
              rounded-lg 
              flex items-center justify-center 
              shadow-sm dark:shadow-gray-900/50
            ">
              <span className="font-bold text-white text-sm">ST</span>
            </div>
            <h1 className="
              text-lg font-semibold 
              text-gray-800 dark:text-gray-100 
              tracking-tight
            ">
              Smart Trials
            </h1>
          </div>
        )}
      </div>
      
      {/* Navigation links */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `
              flex items-center gap-3 px-3 py-3 
              rounded-xl transition-all duration-200 
              group relative
              ${isCollapsed ? 'justify-center' : ''}
              ${
                isActive 
                  ? `
                    bg-gradient-to-r 
                    from-blue-50 to-cyan-50 
                    dark:from-blue-900/30 dark:to-cyan-900/20 
                    text-blue-600 dark:text-blue-400 
                    border border-blue-100 dark:border-blue-800/50 
                    shadow-sm dark:shadow-gray-900/50
                  ` 
                  : `
                    hover:bg-gray-50 dark:hover:bg-gray-800/50 
                    text-gray-600 dark:text-gray-400 
                    hover:text-gray-900 dark:hover:text-gray-200
                  `
              }
              `
            }
          >
            {({ isActive }) => (
              <>
                <div className="relative">
                  <div className={`
                    p-2 rounded-lg transition-colors
                    ${isActive 
                      ? 'bg-white dark:bg-gray-800 shadow-xs' 
                      : 'group-hover:bg-white dark:group-hover:bg-gray-800'
                    }
                  `}>
                    <Icon 
                      size={20} 
                      className={
                        isActive 
                          ? "text-blue-500 dark:text-blue-400" 
                          : "text-gray-500 dark:text-gray-500 group-hover:text-gray-700 dark:group-hover:text-gray-300"
                      } 
                      strokeWidth={isActive ? 2.2 : 1.8}
                    />
                  </div>
                  
                  {/* Active indicator line */}
                  {isActive && (
                    <div className="
                      absolute -left-1 top-1/2 -translate-y-1/2 
                      w-1 h-6 
                      bg-gradient-to-b from-blue-500 to-cyan-400 
                      dark:from-blue-400 dark:to-cyan-500
                      rounded-r-full
                    "></div>
                  )}
                </div>
                
                {/* Label - only visible when expanded */}
                {!isCollapsed && (
                  <div className="flex-1 flex items-center justify-between">
                    <span className="font-medium text-sm tracking-tight">
                      {label}
                    </span>
                    {isActive && (
                      <div className="
                        w-2 h-2 
                        bg-blue-500 dark:bg-blue-400 
                        rounded-full 
                        animate-pulse
                      "></div>
                    )}
                  </div>
                )}
                
                {/* Tooltip for collapsed state */}
                {isCollapsed && (
                  <div className="
                    absolute left-full ml-3 
                    px-3 py-2 
                    bg-gray-900 dark:bg-gray-800 
                    text-white dark:text-gray-200 
                    text-xs font-medium 
                    rounded-lg 
                    opacity-0 invisible 
                    group-hover:opacity-100 group-hover:visible 
                    transition-all duration-200 
                    whitespace-nowrap 
                    z-50 
                    shadow-xl dark:shadow-gray-900
                    before:content-[''] 
                    before:absolute 
                    before:right-full 
                    before:top-1/2 
                    before:-translate-y-1/2 
                    before:border-8 
                    before:border-transparent 
                    before:border-r-gray-900 
                    dark:before:border-r-gray-800
                  ">
                    {label}
                  </div>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      
      {/* Subtle bottom indicator when collapsed */}
      {isCollapsed && (
        <div className="
          p-3 
          border-t border-gray-100 dark:border-gray-800 
          flex justify-center
        ">
          <div className="
            text-xs 
            text-gray-400 dark:text-gray-500 
            font-medium tracking-wider
          ">
            ST
          </div>
        </div>
      )}
    </aside>
  );
}