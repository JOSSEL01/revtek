import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Client, Device, Service } from '../types';

export interface PdfPreviewData {
  doc: jsPDF;
  url: string;
  fileName: string;
  title: string;
}

const addHeader = (doc: jsPDF, title: string) => {
  doc.setFillColor(10, 10, 10);
  doc.rect(0, 0, 210, 30, 'F');

  doc.setTextColor(0, 255, 157);
  doc.setFontSize(20);
  doc.setFont('courier', 'bold');
  doc.text('REVTEK.SYS', 14, 15);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont('courier', 'normal');
  doc.text(`> ${title}`, 14, 23);

  doc.setTextColor(150, 150, 150);
  doc.setFontSize(8);
  doc.text(`Generado: ${new Date().toLocaleString()}`, 140, 23);
};

const addFooter = (doc: jsPDF) => {
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setTextColor(150, 150, 150);
    doc.setFontSize(8);
    doc.text(
      `Sistema de Gestión Técnico - Revtek | Página ${i} de ${pageCount}`,
      105,
      290,
      { align: 'center' },
    );
  }
};

const buildPreviewData = (
  doc: jsPDF,
  title: string,
  fileName: string,
): PdfPreviewData => {
  addFooter(doc);
  const blob = doc.output('blob');
  const url = URL.createObjectURL(blob);

  return {
    doc,
    url,
    fileName,
    title,
  };
};

export const savePdfPreview = (preview: PdfPreviewData | null) => {
  if (!preview) return;
  preview.doc.save(preview.fileName);
};

export const revokePdfPreview = (preview: PdfPreviewData | null) => {
  if (preview?.url) {
    URL.revokeObjectURL(preview.url);
  }
};

export const buildClientsReportPreview = (clients: Client[]): PdfPreviewData => {
  const title = 'Reporte de Clientes';
  const doc = new jsPDF();
  addHeader(doc, title);

  const tableData = clients.map((c, i) => [
    (i + 1).toString(),
    c.fullName,
    c.email,
    c.phone,
    c.address,
  ]);

  autoTable(doc, {
    startY: 40,
    head: [['#', 'Nombre', 'Email', 'Teléfono', 'Dirección']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [0, 255, 157],
      textColor: [0, 0, 0],
      fontStyle: 'bold',
    },
    styles: { fontSize: 9, font: 'courier' },
    alternateRowStyles: { fillColor: [245, 245, 245] },
  });

  return buildPreviewData(doc, title, 'reporte-clientes.pdf');
};

export const buildDevicesReportPreview = (
  devices: Device[],
  clients: Client[],
): PdfPreviewData => {
  const title = 'Reporte de Equipos';
  const doc = new jsPDF();
  addHeader(doc, title);

  const tableData = devices.map((d, i) => {
    const client = clients.find((c) => String(c.id) === String(d.clientId));
    return [
      (i + 1).toString(),
      d.type,
      d.brand,
      d.model,
      d.specs,
      client ? client.fullName : 'N/A',
      d.status.replace('_', ' ').toUpperCase(),
    ];
  });

  autoTable(doc, {
    startY: 40,
    head: [
      ['#', 'Tipo', 'Marca', 'Modelo', 'Specs', 'Propietario', 'Estado'],
    ],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [0, 184, 255],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    styles: { fontSize: 8, font: 'courier' },
    alternateRowStyles: { fillColor: [245, 245, 245] },
  });

  return buildPreviewData(doc, title, 'reporte-equipos.pdf');
};

export const buildServicesReportPreview = (
  services: Service[],
  devices: Device[],
): PdfPreviewData => {
  const title = 'Reporte de Servicios';
  const doc = new jsPDF();
  addHeader(doc, title);

  const tableData = services.map((s, i) => {
    const device = devices.find((d) => String(d.id) === String(s.deviceId));
    return [
      (i + 1).toString(),
      device ? `${device.brand} ${device.model}` : 'N/A',
      s.type.replace(/_/g, ' ').toUpperCase(),
      s.description,
      s.date,
    ];
  });

  autoTable(doc, {
    startY: 40,
    head: [['#', 'Equipo', 'Tipo', 'Descripción', 'Fecha']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [255, 0, 85],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    styles: { fontSize: 9, font: 'courier' },
    alternateRowStyles: { fillColor: [245, 245, 245] },
  });

  return buildPreviewData(doc, title, 'reporte-servicios.pdf');
};

// Funciones directas por si en algún lugar aún quieres descargar sin vista previa
export const generateClientsReport = (clients: Client[]) => {
  const preview = buildClientsReportPreview(clients);
  savePdfPreview(preview);
  revokePdfPreview(preview);
};

export const generateDevicesReport = (devices: Device[], clients: Client[]) => {
  const preview = buildDevicesReportPreview(devices, clients);
  savePdfPreview(preview);
  revokePdfPreview(preview);
};

export const generateServicesReport = (
  services: Service[],
  devices: Device[],
) => {
  const preview = buildServicesReportPreview(services, devices);
  savePdfPreview(preview);
  revokePdfPreview(preview);
};