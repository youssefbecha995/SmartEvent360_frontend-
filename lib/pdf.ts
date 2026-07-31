import jsPDF from 'jspdf';
import type { EventItem, Client, Pack, AppSettings } from './types';

export function generateContractPDF(
  event: EventItem,
  client: Client | undefined,
  packs: Pack[],
  settings: AppSettings,
  t: (key: string) => string,
) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let y = 20;

  // Gold color for header
  const goldR = 212, goldG = 175, goldB = 55;

  // Header bar
  doc.setFillColor(goldR, goldG, goldB);
  doc.rect(0, 0, pageWidth, 12, 'F');

  // Logo / Company name
  doc.setFontSize(22);
  doc.setTextColor(goldR, goldG, goldB);
  doc.setFont('helvetica', 'bold');
  doc.text(settings.companyName || 'SmartEvent360', margin, y);
  y += 8;

  // Company info
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.setFont('helvetica', 'normal');
  doc.text(settings.companyAddress || '', margin, y);
  y += 5;
  doc.text(settings.companyContact || '', margin, y);
  y += 5;
  doc.text(`${t('settings.taxId')}: ${settings.taxId || ''}`, margin, y);
  y += 10;

  // Title
  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'bold');
  doc.text(t('contract.title'), pageWidth / 2, y, { align: 'center' });
  y += 8;

  doc.setDrawColor(goldR, goldG, goldB);
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  // Parties
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(t('contract.parties'), margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.text(`${t('contract.company')}: ${settings.companyName || 'SmartEvent360'}`, margin, y);
  y += 5;
  if (client) {
    doc.text(`${t('contract.client')}: ${client.firstName} ${client.lastName}`, margin, y);
    y += 5;
    doc.text(`${t('common.email')}: ${client.email}`, margin, y);
    y += 5;
    doc.text(`${t('common.phone')}: ${client.phone}`, margin, y);
    if (client.company) {
      y += 5;
      doc.text(`${t('clients.company')}: ${client.company}`, margin, y);
    }
  }
  y += 8;

  // Event details
  doc.setFont('helvetica', 'bold');
  doc.text(`${t('contract.event')}:`, margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(event.name, margin + 35, y);
  y += 6;

  doc.setFont('helvetica', 'bold');
  doc.text(`${t('contract.date')}:`, margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(event.date, margin + 35, y);
  y += 6;

  doc.setFont('helvetica', 'bold');
  doc.text(`${t('contract.time')}:`, margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(`${event.startTime} - ${event.endTime}`, margin + 35, y);
  y += 6;

  doc.setFont('helvetica', 'bold');
  doc.text(`${t('contract.location')}:`, margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(event.location, margin + 35, y);
  y += 8;

  // Pack / Service
  const eventPacks = packs.filter((p) => event.packIds.includes(p.id));
  if (eventPacks.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.text(`${t('contract.pack')}:`, margin, y);
    y += 6;
    doc.setFont('helvetica', 'normal');
    eventPacks.forEach((p) => {
      doc.text(`• ${p.name} - ${(p.promoPrice ?? 0).toLocaleString()} ${settings.currency}`, margin + 5, y);
      y += 5;
      if (p.included) {
        p.included.forEach((item) => {
          doc.setFontSize(8);
          doc.text(`  - ${item}`, margin + 10, y);
          y += 4;
        });
        doc.setFontSize(10);
      }
    });
    y += 4;
  }

  // Financial terms
  const amount = event.amount ?? 0;
  const vat = (amount * settings.vatRate) / 100;
  const total = amount + vat;

  doc.setFont('helvetica', 'bold');
  doc.text(`${t('contract.amount')}:`, margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(`${amount.toLocaleString()} ${settings.currency}`, margin + 35, y);
  y += 6;

  doc.setFont('helvetica', 'bold');
  doc.text(`${t('contract.vat')} (${settings.vatRate}%):`, margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(`${vat.toLocaleString()} ${settings.currency}`, margin + 35, y);
  y += 6;

  doc.setFont('helvetica', 'bold');
  doc.text(`${t('contract.total')}:`, margin, y);
  doc.text(`${total.toLocaleString()} ${settings.currency}`, margin + 35, y);
  y += 10;

  // Terms text
  doc.setFont('helvetica', 'bold');
  doc.text(t('contract.terms'), margin, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const termsLines = doc.splitTextToSize(t('contract.termsText'), pageWidth - margin * 2);
  doc.text(termsLines, margin, y);
  y += termsLines.length * 5 + 8;

  // Signatures
  const sigY = Math.max(y, doc.internal.pageSize.getHeight() - 50);
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.3);
  doc.line(margin, sigY, margin + 70, sigY);
  doc.line(pageWidth - margin - 70, sigY, pageWidth - margin, sigY);
  doc.setFontSize(9);
  doc.text(settings.companyName || 'SmartEvent360', margin, sigY + 5);
  doc.text(t('contract.signature'), margin, sigY + 10);
  if (client) {
    doc.text(`${client.firstName} ${client.lastName}`, pageWidth - margin - 70, sigY + 5);
    doc.text(t('contract.signature'), pageWidth - margin - 70, sigY + 10);
  }

  // Footer
  doc.setFontSize(7);
  doc.setTextColor(150, 150, 150);
  doc.text(t('contract.generated'), pageWidth / 2, doc.internal.pageSize.getHeight() - 5, { align: 'center' });

  // Save
  const fileName = `Contrat_${event.name.replace(/\s+/g, '_')}_${event.date}.pdf`;
  doc.save(fileName);
}
