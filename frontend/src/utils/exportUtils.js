import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';

function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function downloadFile(filename, content, type = 'text/plain') {
  downloadBlob(filename, new Blob([content], { type }));
}

function normaliseRows(rows = []) {
  return rows.map((row) => (typeof row === 'string' ? { item: row } : row || {}));
}

function money(value) {
  if (typeof value !== 'number') return value ?? '';
  return value > 999999 ? `R ${(value / 1000000).toFixed(1)}M` : value.toLocaleString();
}

function cleanValue(value) {
  if (value == null) return '';
  if (typeof value === 'object') return Array.isArray(value) ? `${value.length} item(s)` : JSON.stringify(value);
  return String(money(value));
}

function niceLabel(key) {
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
}

function safeKeys(data) {
  const blocked = new Set(['fileData', 'fileUrl', 'photos']);
  const priority = ['code','name','project','client','role','trade','status','hours','budget','progress','owner','type','level','title','text','time'];
  const all = Array.from(new Set(data.flatMap((row) => Object.keys(row)))).filter(k => !blocked.has(k));
  return [...priority.filter(k => all.includes(k)), ...all.filter(k => !priority.includes(k))].slice(0, 7);
}

function drawHeader(doc, title, pageWidth, margin) {
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 92, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('BuildCore', margin, 36);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Construction Operations Management System', margin, 54);
  doc.setTextColor(255, 159, 10);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(title, margin, 78);
}

export function downloadPdf(title, rows = [], options = {}) {
  const data = normaliseRows(rows);
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 38;
  let y = 116;

  const addPage = () => { doc.addPage(); drawHeader(doc, title, pageWidth, margin); y = 116; };
  const need = (h) => { if (y + h > pageHeight - 44) addPage(); };

  drawHeader(doc, title, pageWidth, margin);
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleString()}`, margin, y);
  doc.text(`Records: ${data.length}`, pageWidth - margin - 82, y);
  y += 22;

  if (options.subtitle) {
    doc.setFontSize(10);
    const lines = doc.splitTextToSize(options.subtitle, pageWidth - margin * 2);
    doc.text(lines, margin, y);
    y += lines.length * 13 + 12;
  }

  const summary = options.summary || [['Total records', data.length], ['Report type', title], ['Source', 'BuildCore system data']];
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Executive Summary', margin, y);
  y += 12;
  const cardGap = 8;
  const cardW = (pageWidth - margin * 2 - cardGap * 2) / 3;
  summary.slice(0, 6).forEach((item, i) => {
    if (i === 3) y += 60;
    const x = margin + (i % 3) * (cardW + cardGap);
    doc.setDrawColor(226, 232, 240);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(x, y, cardW, 50, 7, 7, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(String(item[0]).slice(0, 24), x + 10, y + 17);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(doc.splitTextToSize(String(item[1]).slice(0, 28), cardW - 20), x + 10, y + 37);
  });
  y += summary.length > 3 ? 74 : 62;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text('Detailed Records', margin, y);
  y += 16;

  if (!data.length) {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text('No records available yet. Add data in BuildCore, then export again.', margin, y + 10);
  } else {
    const keys = safeKeys(data);
    const tableW = pageWidth - margin * 2;
    const colW = tableW / keys.length;
    const drawTableHeader = () => {
      need(28);
      doc.setFillColor(15, 23, 42);
      doc.rect(margin, y, tableW, 24, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      keys.forEach((k, i) => doc.text(niceLabel(k).slice(0, 16), margin + i * colW + 6, y + 15));
      y += 24;
    };
    drawTableHeader();
    data.slice(0, 120).forEach((row, idx) => {
      const cellLines = keys.map(k => doc.splitTextToSize(cleanValue(row[k]).slice(0, 160), colW - 12));
      const rowH = Math.max(30, Math.min(86, Math.max(...cellLines.map(lines => lines.length)) * 10 + 14));
      need(rowH + 8);
      if (y < 125) drawTableHeader();
      doc.setFillColor(idx % 2 ? 255 : 248, idx % 2 ? 255 : 250, idx % 2 ? 255 : 252);
      doc.setDrawColor(226, 232, 240);
      doc.rect(margin, y, tableW, rowH, 'FD');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      doc.setTextColor(15, 23, 42);
      keys.forEach((k, i) => {
        const x = margin + i * colW + 6;
        doc.text(cellLines[i].slice(0, 7), x, y + 12);
      });
      y += rowH;
    });
  }

  const pages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`BuildCore Confidential · Page ${i} of ${pages}`, margin, pageHeight - 24);
  }
  doc.save(`${title.replace(/[^a-z0-9]+/gi, '_')}.pdf`);
}

export function downloadCsv(filename, rows = []) {
  const data = normaliseRows(rows).map((row) => {
    const clean = {};
    Object.entries(row).forEach(([key, value]) => {
      if (!['fileData','fileUrl','photos'].includes(key)) clean[niceLabel(key)] = cleanValue(value);
    });
    return clean;
  });
  const ws = XLSX.utils.json_to_sheet(data.length ? data : [{ Message: 'No data available yet' }]);
  ws['!cols'] = Object.keys(data[0] || { Message: '' }).map(() => ({ wch: 24 }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'BuildCore Data');
  XLSX.writeFile(wb, filename.replace(/\.csv$/i, '.xlsx').replace(/\.xls$/i, '.xlsx'));
}
