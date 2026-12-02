import { useEffect } from 'react';
import { CheckCircle2, XCircle, X } from 'lucide-react';

interface ToastProps {
  message: string;
  type: 'success' | 'error';
  onClose: () => void;
}

export function Toast({ message, type, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      role="status"
      className={`fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-5 sm:right-5 z-50 flex items-center gap-3 rounded-md bg-[#121212] px-4 py-3.5 shadow-2xl border max-w-sm sm:w-auto font-mono ${
        type === 'success' ? 'border-[#00ff9d]/40' : 'border-red-500/40'
      }`}
    >
      {type === 'success' ? (
        <CheckCircle2 className="h-5 w-5 text-[#00ff9d] shrink-0" />
      ) : (
        <XCircle className="h-5 w-5 text-red-400 shrink-0" />
      )}
      <p className="text-xs sm:text-sm font-medium text-slate-200 flex-1 break-words">{message}</p>
      <button
        type="button"
        onClick={onClose}
        className="p-1.5 text-slate-400 hover:text-white transition-colors shrink-0"
        aria-label="Cerrar notificación"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}