import React, { useEffect } from 'react';
import { strings } from '../utils/strings';

interface CancelModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const CancelModal = ({ isOpen, onConfirm, onCancel }: CancelModalProps) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isOpen && e.key === 'Enter') {
        onConfirm();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onConfirm]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-[var(--bg-overlay)]">
      <div className="border rounded-xl p-6 max-w-sm w-full shadow-2xl bg-[var(--bg-secondary)] border-[var(--border-primary)]">
        <h3 className="text-lg font-semibold mb-2 text-[var(--text-primary)]">
          {strings.edit.modal.title}
        </h3>
        <p className="text-sm mb-6 text-[var(--text-muted)]">
          {strings.edit.modal.description}
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={onCancel} className="btn btn-secondary">
            {strings.edit.modal.cancel}
          </button>
          <button onClick={onConfirm} className="btn btn-danger">
            {strings.edit.modal.confirm}
          </button>
        </div>
      </div>
    </div>
  );
};
