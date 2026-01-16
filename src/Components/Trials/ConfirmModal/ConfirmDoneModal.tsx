import React from "react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  trialName: string;
}

export const ConfirmDoneModal: React.FC<Props> = ({ isOpen, onClose, onConfirm, trialName }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-green-500 text-black p-6 rounded-xl w-96 shadow-lg">
        <h2 className="text-xl font-bold mb-4">Bajarildi ✅</h2>
        <p className="mb-6">Siz <strong>{trialName}</strong> sinovini bajarildi deb belgilamoqchimisiz?</p>
        <div className="flex justify-between gap-2">
          <button
            onClick={onConfirm}
            className="flex-1 bg-black text-white px-3 py-2 rounded hover:bg-gray-800"
          >
            Ha
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-black/50 text-white px-3 py-2 rounded hover:bg-gray-700"
          >
            Yo‘q
          </button>
        </div>
      </div>
    </div>
  );
};
