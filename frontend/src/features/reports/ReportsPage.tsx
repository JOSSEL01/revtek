import { useState, useEffect } from 'react';
import { Eye, Users, MonitorSmartphone, Wrench, Terminal } from 'lucide-react';
import { clientsService } from '../clients/clientsService';
import { devicesService } from '../devices/devicesService';
import { servicesService } from '../services/servicesService';
import {
  buildClientsReportPreview,
  buildDevicesReportPreview,
  buildServicesReportPreview,
  revokePdfPreview,
  type PdfPreviewData,
} from '../../lib/pdf';
import { PdfPreviewModal } from '../../components/PdfPreviewModal';
import type { Client, Device, Service } from '../../types';

export function ReportsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [pdfPreview, setPdfPreview] = useState<PdfPreviewData | null>(null);

  useEffect(() => {
    const loadData = async () => {
      const [c, d, s] = await Promise.all([
        clientsService.list(),
        devicesService.list(),
        servicesService.list(),
      ]);
      setClients(c);
      setDevices(d);
      setServices(s);
    };
    loadData();
  }, []);

  const handleGenerate = async (type: 'clients' | 'devices' | 'services') => {
    setIsGenerating(true);
    await new Promise((r) => setTimeout(r, 300));

    if (pdfPreview) {
      revokePdfPreview(pdfPreview);
    }

    if (type === 'clients') {
      setPdfPreview(buildClientsReportPreview(clients));
    } else if (type === 'devices') {
      setPdfPreview(buildDevicesReportPreview(devices, clients));
    } else if (type === 'services') {
      setPdfPreview(buildServicesReportPreview(services, devices));
    }

    setIsGenerating(false);
  };

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-white truncate">
            Reportes del Sistema
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            // Genera y previsualiza documentos PDF con la información del taller.
          </p>
        </div>
      </div>

      <div className="border border-[#2a2a2a] bg-[#121212] p-3.5 sm:p-4 rounded-md min-w-0">
        <div className="flex items-center gap-2 text-[#00ff9d] mb-1.5">
          <Terminal size={16} className="shrink-0" />{' '}
          <span className="font-bold truncate">pdf.generator.sh</span>
        </div>
        <p className="text-slate-400 text-xs">
          // Selecciona el tipo de reporte para ver su vista previa antes de descargarlo.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Reporte de Clientes */}
        <div className="bg-[#121212] border border-[#2a2a2a] p-5 sm:p-6 rounded-md flex flex-col items-center text-center hover:border-[#00ff9d]/50 transition-colors min-w-0">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#1a1a1a] rounded-full flex items-center justify-center mb-4 border border-[#2a2a2a] shrink-0">
            <Users className="text-[#00ff9d] w-7 h-7 sm:w-8 sm:h-8" />
          </div>
          <h3 className="text-base sm:text-lg font-bold text-white mb-2">
            Reporte de Clientes
          </h3>
          <p className="text-slate-400 text-xs sm:text-sm mb-6 flex-1">
            Previsualiza y descarga un PDF con el listado completo de los{' '}
            {clients.length} clientes registrados.
          </p>
          <button
            type="button"
            onClick={() => handleGenerate('clients')}
            disabled={isGenerating}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 bg-[#00ff9d]/10 text-[#00ff9d] border border-[#00ff9d]/30 py-2.5 px-4 rounded hover:bg-[#00ff9d] hover:text-black transition-all disabled:opacity-50 text-xs sm:text-sm font-bold"
          >
            <Eye size={18} className="shrink-0" />{' '}
            {isGenerating ? 'Generando...' : 'Vista previa PDF'}
          </button>
        </div>

        {/* Reporte de Equipos */}
        <div className="bg-[#121212] border border-[#2a2a2a] p-5 sm:p-6 rounded-md flex flex-col items-center text-center hover:border-[#00b8ff]/50 transition-colors min-w-0">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#1a1a1a] rounded-full flex items-center justify-center mb-4 border border-[#2a2a2a] shrink-0">
            <MonitorSmartphone className="text-[#00b8ff] w-7 h-7 sm:w-8 sm:h-8" />
          </div>
          <h3 className="text-base sm:text-lg font-bold text-white mb-2">
            Reporte de Equipos
          </h3>
          <p className="text-slate-400 text-xs sm:text-sm mb-6 flex-1">
            Previsualiza y descarga un PDF con el listado de los{' '}
            {devices.length} equipos y sus propietarios.
          </p>
          <button
            type="button"
            onClick={() => handleGenerate('devices')}
            disabled={isGenerating}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 bg-[#00b8ff]/10 text-[#00b8ff] border border-[#00b8ff]/30 py-2.5 px-4 rounded hover:bg-[#00b8ff] hover:text-black transition-all disabled:opacity-50 text-xs sm:text-sm font-bold"
          >
            <Eye size={18} className="shrink-0" />{' '}
            {isGenerating ? 'Generando...' : 'Vista previa PDF'}
          </button>
        </div>

        {/* Reporte de Servicios */}
        <div className="bg-[#121212] border border-[#2a2a2a] p-5 sm:p-6 rounded-md flex flex-col items-center text-center hover:border-[#ff0055]/50 transition-colors min-w-0 md:col-span-2 lg:col-span-1">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#1a1a1a] rounded-full flex items-center justify-center mb-4 border border-[#2a2a2a] shrink-0">
            <Wrench className="text-[#ff0055] w-7 h-7 sm:w-8 sm:h-8" />
          </div>
          <h3 className="text-base sm:text-lg font-bold text-white mb-2">
            Reporte de Servicios
          </h3>
          <p className="text-slate-400 text-xs sm:text-sm mb-6 flex-1">
            Previsualiza y descarga un PDF con el historial de los{' '}
            {services.length} servicios realizados.
          </p>
          <button
            type="button"
            onClick={() => handleGenerate('services')}
            disabled={isGenerating}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 bg-[#ff0055]/10 text-[#ff0055] border border-[#ff0055]/30 py-2.5 px-4 rounded hover:bg-[#ff0055] hover:text-white transition-all disabled:opacity-50 text-xs sm:text-sm font-bold"
          >
            <Eye size={18} className="shrink-0" />{' '}
            {isGenerating ? 'Generando...' : 'Vista previa PDF'}
          </button>
        </div>
      </div>

      {/* Modal de vista previa antes de descargar */}
      <PdfPreviewModal
        preview={pdfPreview}
        onClose={() => setPdfPreview(null)}
      />
    </div>
  );
}