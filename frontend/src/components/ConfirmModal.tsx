import { AlertTriangle } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = '¿Estás seguro?',
  message = 'Esta acción no se puede deshacer.',
}: ConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm font-mono">
      <div className="bg-[#121212] border border-[#2a2a2a] rounded-md shadow-2xl w-full max-w-sm p-5 sm:p-6 text-center max-h-[90dvh] overflow-y-auto min-w-0">
        <div className="mx-auto flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-red-500/10 border border-red-500/30 mb-4 shrink-0">
          <AlertTriangle className="h-6 w-6 sm:h-7 sm:w-7 text-red-400" />
        </div>
        <h3 className="text-base sm:text-lg font-bold text-white mb-2 break-words">{title}</h3>
        <p className="text-xs sm:text-sm text-slate-400 mb-6 break-words">{message}</p>
        
        <div className="flex flex-col-reverse sm:flex-row gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary flex-1"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex-1 min-h-[42px] px-4 py-2 text-xs sm:text-sm font-bold text-white bg-red-600/90 hover:bg-red-500 border border-red-500/40 rounded-md transition"
          >
            Sí, eliminar
          </button>
        </div>
      </div>
    </div>
  );
}