import React, { useState } from "react";
import { useNotificationStore } from "../../store/notification.store";
import { Bell } from "lucide-react";

export const NotificationDropdown: React.FC = () => {
  const { notifications, removeNotification } = useNotificationStore();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="relative">
        <Bell size={24} />
        {notifications.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
            {notifications.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-gray-900 text-white rounded shadow-lg z-50 p-2 max-h-80 overflow-y-auto">
          {notifications.length === 0 && <p className="text-gray-400 text-sm">Bildirishnoma yo'q</p>}
          {notifications.map((n: { id: string; userName: string; daysLeft: number }) => (
            <div key={n.id} className="border-b border-gray-700 p-2 flex justify-between items-center">
              <div className="text-sm">{`${n.userName} - ${n.daysLeft} kun qoldi`}</div>
              <button
                onClick={() => removeNotification(n.id)}
                className="bg-cyan-500 hover:bg-cyan-600 px-2 py-1 rounded text-xs"
              >
                OK
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
