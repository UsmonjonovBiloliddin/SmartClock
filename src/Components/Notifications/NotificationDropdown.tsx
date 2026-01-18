import React, { useEffect, useRef, useState } from "react";
import { useNotificationStore } from "../../store/notification.store";
import { Bell, Volume2, VolumeX } from "lucide-react";
import type { Notification } from "../../Types/notification";

function beep() {
  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
  const ctx = new AudioCtx();

  const o = ctx.createOscillator();
  const g = ctx.createGain();

  o.type = "sine";
  o.frequency.value = 880;
  g.gain.value = 0.08;

  o.connect(g);
  g.connect(ctx.destination);

  o.start();
  setTimeout(() => {
    o.stop();
    ctx.close();
  }, 180);
}

function speak(text: string) {
  if (!("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);

  u.lang = "uz-UZ";
  u.rate = 1;
  u.pitch = 1;
  u.volume = 1;

  window.speechSynthesis.speak(u);
}

export const NotificationDropdown: React.FC = () => {
  const { notifications, removeNotification } = useNotificationStore();
  const [open, setOpen] = useState(false);

  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem("voiceEnabled");
    return saved ? JSON.parse(saved) : false;
  });

  const seenIdsRef = useRef<Set<string>>(new Set());
  const lastSpokenAtRef = useRef<number>(0);

  const toggleVoice = () => {
    setVoiceEnabled((p) => {
      const next = !p;
      localStorage.setItem("voiceEnabled", JSON.stringify(next));
      return next;
    });

    try {
      beep();
    } catch {}
  };

  useEffect(() => {
    const prev = seenIdsRef.current;
    const currentIds = new Set<string>(notifications.map((n) => n.id));
    const newOnes = notifications.filter((n) => !prev.has(n.id));
    seenIdsRef.current = currentIds;

    if (!voiceEnabled) return;
    if (newOnes.length === 0) return;

    const now = Date.now();
    if (now - lastSpokenAtRef.current < 3000) return;
    lastSpokenAtRef.current = now;

    const n = newOnes[0];

    try {
      beep();
    } catch {}

    const msg =
      n.daysLeft <= 0
        ? `${n.userName}. Sinov vaqti tugadi.`
        : `${n.userName}. Sinovga ${n.daysLeft} kun qoldi.`;

    speak(msg);
  }, [notifications, voiceEnabled]);

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        <button onClick={() => setOpen(!open)} className="relative">
          <Bell size={24} />
          {notifications.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
              {notifications.length > 9 ? "9+" : notifications.length}
            </span>
          )}
        </button>

        <button
          onClick={toggleVoice}
          className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800"
          title={voiceEnabled ? "Ovozni o‘chirish" : "Ovozni yoqish"}
        >
          {voiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      </div>

      {open && (
        <div className="absolute right-0 mt-2 w-72 bg-gray-900 text-white rounded-xl shadow-lg z-50 p-2 max-h-80 overflow-y-auto">
          {notifications.length === 0 && (
            <p className="text-gray-400 text-sm px-2 py-2">
              Bildirishnoma yo'q
            </p>
          )}

          {notifications.map((n: Notification) => (
            <div
              key={n.id}
              className="border-b border-gray-700/70 p-2 flex items-center gap-2"
            >
              {/* ✅ Text container: min-w-0 + flex-1 => truncate ishlaydi */}
              <div className="min-w-0 flex-1">
                {/* 1-qator: ism-familiya + kun */}
                <div className="flex items-center gap-2 min-w-0">
                  <span className="truncate text-sm font-medium">
                    {n.userName.slice(0, 15)}
                  </span>
                  <span className="shrink-0 text-xs text-gray-300">
                    — {n.daysLeft} kun
                  </span>
                </div>

                {/* 2-qator (xohlasang): qisqa caption */}
                <div className="truncate text-xs text-gray-400">
                  {n.daysLeft <= 0 ? "Sinov vaqti tugadi" : "Sinov muddati yaqinlashmoqda"}
                </div>
              </div>

              {/* OK button */}
              <button
                onClick={() => removeNotification(n.id)}
                className="shrink-0 bg-cyan-500 hover:bg-cyan-600 px-2 py-1 rounded text-xs"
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
