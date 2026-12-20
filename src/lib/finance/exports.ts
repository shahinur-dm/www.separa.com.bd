"use client";

import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export interface ExportSheetConfig {
  filenameBase: string;
  reportTitle: string;
  subtitle?: string;
  companyName?: string;
  companyContact?: string;
  columns: string[];
  rows: Array<Array<string | number>>;
  totalsRow?: Array<string | number>;
}

/** Downloads an Excel (.xlsx) workbook with full Unicode / Bengali support and totals row. */
export function exportToExcelReport(cfg: ExportSheetConfig): void {
  const sheetRows: Array<Array<string | number>> = [
    [cfg.companyName || "Shukran Air International & SEPARA Overseas"],
    [cfg.companyContact || "55B Noakhali Tower (Lift 12), Purana Paltan, Dhaka-1000 | +880 1805-051199"],
    [cfg.reportTitle],
    ...(cfg.subtitle ? [[cfg.subtitle]] : []),
    [],
    cfg.columns,
    ...cfg.rows,
  ];
  if (cfg.totalsRow) {
    sheetRows.push(cfg.totalsRow);
  }

  const ws = XLSX.utils.aoa_to_sheet(sheetRows);
  ws["!cols"] = cfg.columns.map((col, idx) => {
    const maxLen = Math.max(
      col.length + 2,
      ...cfg.rows.slice(0, 100).map((r) => String(r[idx] ?? "").length + 2)
    );
    return { wch: Math.min(44, Math.max(12, maxLen)) };
  });

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Report");
  XLSX.writeFile(wb, `${cfg.filenameBase}.xlsx`);
}

/** Downloads a branded A4 PDF report via jsPDF + autoTable. */
export function exportToPdfReport(cfg: ExportSheetConfig): void {
  const orientation = cfg.columns.length > 7 ? "landscape" : "portrait";
  const doc = new jsPDF({ orientation, unit: "pt", format: "a4" });

  doc.setFillColor(8, 37, 74); // #08254A deep navy brand header
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 64, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text(cfg.companyName || "Shukran Air International & SEPARA Overseas", 32, 26);

  doc.setFontSize(9);
  doc.text(
    cfg.companyContact || "55B Noakhali Tower (Lift 12), Purana Paltan, Dhaka-1000 | +880 1805-051199",
    32,
    42
  );
  doc.text(`Generated: ${new Date().toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })} (BDT)`, 32, 54);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.text(cfg.reportTitle, 32, 86);
  if (cfg.subtitle) {
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(cfg.subtitle, 32, 102);
  }

  const body = cfg.totalsRow ? [...cfg.rows, cfg.totalsRow] : cfg.rows;
  autoTable(doc, {
    startY: cfg.subtitle ? 114 : 100,
    head: [cfg.columns],
    body,
    styles: {
      fontSize: cfg.columns.length > 8 ? 7.5 : 8.5,
      cellPadding: 5,
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    didParseCell: (hookData) => {
      if (cfg.totalsRow && hookData.section === "body" && hookData.row.index === body.length - 1) {
        hookData.cell.styles.fontStyle = "bold";
        hookData.cell.styles.fillColor = [239, 246, 255];
      }
    },
    margin: { left: 28, right: 28 },
  });

  doc.save(`${cfg.filenameBase}.pdf`);
}

/** Opens a crisp A4 Print / Bengali-safe PDF view supporting full English & Hind Siliguri Bengali scripts. */
export function openA4PrintReport(cfg: ExportSheetConfig): void {
  const win = window.open("", "_blank", "width=1024,height=768");
  if (!win) return;

  const esc = (s: unknown) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const ths = cfg.columns.map((c) => `<th>${esc(c)}</th>`).join("");
  const trs = cfg.rows
    .map(
      (r) =>
        `<tr>${r.map((cell) => `<td>${esc(cell)}</td>`).join("")}</tr>`
    )
    .join("");
  const totalTr = cfg.totalsRow
    ? `<tr class="totals-row">${cfg.totalsRow.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`
    : "";

  win.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${esc(cfg.reportTitle)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 ${cfg.columns.length > 7 ? "landscape" : "portrait"}; margin: 14mm; }
    body { font-family: 'Plus Jakarta Sans', 'Hind Siliguri', sans-serif; color: #0f172a; margin: 0; font-size: 11px; }
    .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #08254a; padding-bottom: 10px; margin-bottom: 14px; }
    .brand { display: flex; align-items: center; gap: 12px; }
    .brand img { height: 40px; width: auto; object-fit: contain; }
    .title { font-size: 16px; font-weight: 800; color: #08254a; margin: 0 0 4px; }
    .sub { color: #64748b; font-size: 10.5px; margin: 0 0 12px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th { background: #08254a; color: #fff; text-align: left; padding: 6px 8px; font-size: 10px; text-transform: uppercase; }
    td { border-bottom: 1px solid #e2e8f0; padding: 6px 8px; vertical-align: top; }
    tr:nth-child(even) td { background: #f8fafc; }
    .totals-row td { background: #eff6ff !important; font-weight: 800; border-top: 2px solid #2563eb; }
    .actions { margin-bottom: 12px; }
    @media print { .actions { display: none; } }
  </style>
</head>
<body>
  <div class="actions"><button onclick="window.print()" style="padding:8px 16px;background:#2563eb;color:#fff;border:none;border-radius:6px;font-weight:700;cursor:pointer;">Print / Save A4 PDF</button></div>
  <div class="hdr">
    <div class="brand">
      <img src="/images/brand/shukran-logo.png" alt="Shukran" />
      <img src="/images/brand/separa-logo.png" alt="SEPARA" />
    </div>
    <div style="text-align:right;font-size:10px;color:#475569;">
      <strong style="color:#08254a;">Shukran Air International &amp; SEPARA Overseas</strong><br/>
      55B Noakhali Tower (Lift 12), Purana Paltan, Dhaka-1000<br/>
      Hotline: +880 1805-051199
    </div>
  </div>
  <h1 class="title">${esc(cfg.reportTitle)}</h1>
  ${cfg.subtitle ? `<p class="sub">${esc(cfg.subtitle)}</p>` : ""}
  <table>
    <thead><tr>${ths}</tr></thead>
    <tbody>${trs}${totalTr}</tbody>
  </table>
</body>
</html>`);
  win.document.close();
}
