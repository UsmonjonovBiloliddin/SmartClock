import React from "react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  trialName: string;
}

export const ConfirmDeleteModal: React.FC<Props> = ({ isOpen, onClose, onConfirm, trialName }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-gray-800 text-white p-6 rounded-xl w-96 shadow-lg">
        <h2 className="text-xl font-bold mb-4">O‘chirish 🗑</h2>
        <p className="mb-6">Siz <strong>{trialName}</strong> sinovini o‘chirmoqchimisiz?</p>
        <div className="flex justify-between gap-2">
          <button
            onClick={onConfirm}
            className="flex-1 bg-red-500 text-black px-3 py-2 rounded hover:bg-red-600"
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
