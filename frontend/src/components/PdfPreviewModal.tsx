import { useEffect } from 'react';
import { Download, FileText, X } from 'lucide-react';
import {
  revokePdfPreview,
  savePdfPreview,
  type PdfPreviewData,
} from '../lib/pdf';

interface PdfPreviewModalProps {
  preview: PdfPreviewData | null;
  onClose: () => void;
}

export function PdfPreviewModal({ preview, onClose }: PdfPreviewModalProps) {
  useEffect(() => {
    if (!preview) return;
    return () => {
      revokePdfPreview(preview);
    };
  }, [preview]);

  if (!preview) return null;

  const handleClose = () => {
    revokePdfPreview(preview);
    onClose();
  };

  const handleDownload = () => {
    savePdfPreview(preview);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6 font-mono">
      <div className="flex w-full max-w-4xl flex-col rounded-lg border border-[#2a2a2a] bg-[#121212] text-white shadow-2xl overflow-hidden">
        {/* Encabezado del modal */}
        <div className="flex items-center justify-between border-b border-[#2a2a2a] bg-[#0a0a0a] px-4 py-3">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="h-5 w-5 text-[#00ff9d] shrink-0" />
            <div className="truncate">
              <p className="text-sm font-bold text-white truncate">
                Vista previa: {preview.title}
              </p>
              <p className="text-xs text-slate-400 truncate">
                {preview.fileName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar vista previa"
            className="rounded p-1.5 text-slate-400 hover:bg-[#1a1a1a] hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Visor PDF */}
        <div className="bg-[#181818] p-2 sm:p-4">
          <iframe
            src={preview.url}
            title={`Vista previa de ${preview.title}`}
            className="h-[65vh] sm:h-[70vh] w-full rounded border border-[#2a2a2a] bg-white"
          />
        </div>

        {/* Acciones: cancelar o descargar */}
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 border-t border-[#2a2a2a] bg-[#0a0a0a] px-4 py-3">
          <button
            type="button"
            onClick={handleClose}
            className="btn-secondary px-4 py-2 text-xs sm:text-sm"
          >
            Cerrar sin descargar
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="btn-primary inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm"
          >
            <Download className="h-4 w-4 shrink-0" />
            Descargar PDF
          </button>
        </div>
      </div>
    </div>
  );
}