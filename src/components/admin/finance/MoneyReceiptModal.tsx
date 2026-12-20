"use client";

import jsPDF from "jspdf";
import { Printer, Download, X, CheckCircle2 } from "lucide-react";
import { BrandLogos } from "@/components/shared/BrandLogos";
import { Button } from "@/components/ui/primitives";
import { formatBdtFromPaisa } from "@/lib/finance/money";

export interface MoneyReceiptData {
  receiptNumber: string;
  paymentReference: string;
  paymentDate: string;
  responsiblePartyName: string;
  responsiblePartyType: string;
  registrationReference?: string;
  invoiceNumber: string;
  serviceCategory: string;
  previousBalancePaisa: number;
  amountPaisa: number;
  remainingBalancePaisa: number;
  paymentMethod: string;
  accountDestination?: string;
  transactionReference?: string;
  installmentMilestone?: string;
  remarks?: string;
  receivedByName: string;
  isReversed?: boolean;
  reversalReference?: string;
}

export function MoneyReceiptModal({
  receipt,
  onClose,
}: {
  receipt: MoneyReceiptData | null;
  onClose: () => void;
}) {
  if (!receipt) return null;

  const formattedDate = new Date(receipt.paymentDate).toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const handleDownloadPdf = () => {
    const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
    doc.setFillColor(8, 37, 74);
    doc.rect(0, 0, 595, 76, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(15);
    doc.text("SHUKRAN AIR INTERNATIONAL & SEPARA OVERSEAS", 36, 30);
    doc.setFontSize(9);
    doc.text("55B Noakhali Tower (Lift 12), Purana Paltan, Dhaka-1000 | +880 1805-051199 | info@separa.com.bd", 36, 48);
    doc.text("OFFICIAL MONEY RECEIPT", 36, 64);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(12);
    doc.text(`Receipt No: ${receipt.receiptNumber}`, 36, 108);
    doc.text(`Date: ${formattedDate}`, 360, 108);

    const rows: Array<[string, string]> = [
      ["Customer / Agent", `${receipt.responsiblePartyName} (${receipt.responsiblePartyType})`],
      ["Service Category", receipt.serviceCategory],
      ["Invoice Reference", receipt.invoiceNumber],
      ["Registration / File Ref", receipt.registrationReference || "-"],
      ["Previous Balance", formatBdtFromPaisa(receipt.previousBalancePaisa)],
      ["Amount Received", formatBdtFromPaisa(receipt.amountPaisa)],
      ["Remaining Balance", formatBdtFromPaisa(receipt.remainingBalancePaisa)],
      ["Payment Method", `${receipt.paymentMethod}${receipt.accountDestination ? ` (${receipt.accountDestination})` : ""}`],
      ["Transaction Reference", receipt.transactionReference || "-"],
      ["Milestone / Remarks", [receipt.installmentMilestone, receipt.remarks].filter(Boolean).join(" — ") || "-"],
      ["Received By", receipt.receivedByName],
    ];

    let y = 138;
    for (const [k, v] of rows) {
      doc.setFillColor(248, 250, 252);
      doc.rect(36, y - 14, 170, 24, "F");
      doc.setDrawColor(226, 232, 240);
      doc.rect(36, y - 14, 523, 24);
      doc.setFontSize(9.5);
      doc.setTextColor(71, 85, 105);
      doc.text(k, 44, y + 2);
      doc.setTextColor(15, 23, 42);
      doc.text(v.slice(0, 68), 216, y + 2);
      y += 24;
    }

    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text("Authorized Signature & Seal", 400, y + 60);
    doc.line(380, y + 46, 540, y + 46);
    doc.save(`${receipt.receiptNumber}.pdf`);
  };

  const handlePrint = () => {
    const win = window.open("", "_blank", "width=850,height=950");
    if (!win) return;
    const esc = (v: unknown) =>
      String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    win.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${esc(receipt.receiptNumber)} — Official Money Receipt</title>
  <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 portrait; margin: 16mm; }
    body { font-family: 'Plus Jakarta Sans', 'Hind Siliguri', sans-serif; color: #0f172a; margin: 0; }
    .box { border: 1.5px solid #cbd5e1; border-radius: 12px; padding: 24px; max-width: 720px; margin: auto; }
    .top { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #08254a; padding-bottom: 14px; margin-bottom: 18px; }
    .logos { display: flex; align-items: center; gap: 12px; }
    .logos img { height: 44px; width: auto; }
    .badge { display: inline-block; background: #08254a; color: #fff; font-weight: 800; padding: 5px 12px; border-radius: 999px; font-size: 11px; }
    table { width: 100%; border-collapse: collapse; margin-top: 14px; font-size: 13px; }
    td { padding: 9px 12px; border: 1px solid #e2e8f0; }
    td:first-child { width: 38%; background: #f8fafc; font-weight: 700; color: #475569; }
    .amt { background: #ecfdf5; color: #065f46; font-weight: 800; font-size: 15px; }
    .sig { margin-top: 48px; display: flex; justify-content: space-between; font-size: 12px; color: #475569; }
    .sig-line { border-top: 1px solid #0f172a; padding-top: 6px; width: 190px; text-align: center; }
    @media print { .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="no-print" style="text-align:center;margin:12px;">
    <button onclick="window.print()" style="padding:8px 18px;background:#2563eb;color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;">Print A4 Money Receipt</button>
  </div>
  <div class="box">
    <div class="top">
      <div class="logos">
        <img src="/images/brand/shukran-logo.png" alt="Shukran Air International" />
        <img src="/images/brand/separa-logo.png" alt="SEPARA Overseas" />
      </div>
      <div style="text-align:right;font-size:11px;color:#475569;">
        <div class="badge">OFFICIAL MONEY RECEIPT</div><br/>
        <strong>Shukran Air International &amp; SEPARA Overseas</strong><br/>
        55B Noakhali Tower (Lift 12), Purana Paltan, Dhaka-1000<br/>
        Hotline: +880 1805-051199 • info@separa.com.bd
      </div>
    </div>
    ${receipt.isReversed ? `<div style="background:#fef2f2;border:1px solid #fca5a5;color:#b91c1c;padding:10px;border-radius:8px;font-weight:800;margin-bottom:12px;">REVERSED TRANSACTION (${esc(receipt.reversalReference)})</div>` : ""}
    <table>
      <tr><td>Receipt Number</td><td><strong>${esc(receipt.receiptNumber)}</strong> (Ref: ${esc(receipt.paymentReference)})</td></tr>
      <tr><td>Payment Date</td><td>${esc(formattedDate)} (Asia/Dhaka)</td></tr>
      <tr><td>Received From</td><td><strong>${esc(receipt.responsiblePartyName)}</strong> (${esc(receipt.responsiblePartyType)})</td></tr>
      <tr><td>Service Category</td><td>${esc(receipt.serviceCategory)}</td></tr>
      <tr><td>Invoice / Registration Ref</td><td>${esc(receipt.invoiceNumber)}${receipt.registrationReference ? ` • ${esc(receipt.registrationReference)}` : ""}</td></tr>
      <tr><td>Previous Balance</td><td>${esc(formatBdtFromPaisa(receipt.previousBalancePaisa))}</td></tr>
      <tr><td>Amount Received</td><td class="amt">${esc(formatBdtFromPaisa(receipt.amountPaisa))}</td></tr>
      <tr><td>Remaining Balance</td><td><strong>${esc(formatBdtFromPaisa(receipt.remainingBalancePaisa))}</strong></td></tr>
      <tr><td>Payment Method &amp; Account</td><td>${esc(receipt.paymentMethod)}${receipt.accountDestination ? ` — ${esc(receipt.accountDestination)}` : ""}</td></tr>
      <tr><td>Transaction Reference</td><td>${esc(receipt.transactionReference || "-")}</td></tr>
      <tr><td>Milestone / Remarks</td><td>${esc([receipt.installmentMilestone, receipt.remarks].filter(Boolean).join(" — ") || "-")}</td></tr>
      <tr><td>Received By</td><td>${esc(receipt.receivedByName)}</td></tr>
    </table>
    <div class="sig">
      <div class="sig-line">Customer / Depositor Signature</div>
      <div class="sig-line">Authorized Signature &amp; Office Seal</div>
    </div>
  </div>
</body>
</html>`);
    win.document.close();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#08254A]/60 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-label="Printable Money Receipt"
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between border-b border-[#E2E8F0] pb-4">
          <div className="flex items-center gap-3">
            <BrandLogos variant="header" />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt modal"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F4F7FC] p-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
              <span>Official Money Receipt</span>
            </div>
            <div className="mt-1 text-lg font-extrabold text-[#08254A]">{receipt.receiptNumber}</div>
            <div className="text-xs text-[#64748B]">{formattedDate} (BDT)</div>
          </div>
          <div className="text-right">
            <div className="text-xs font-semibold text-[#64748B]">Amount Received</div>
            <div className="text-2xl font-extrabold text-[#10B981]">
              {formatBdtFromPaisa(receipt.amountPaisa)}
            </div>
          </div>
        </div>

        {receipt.isReversed && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-bold text-red-700">
            REVERSED TRANSACTION ({receipt.reversalReference})
          </div>
        )}

        <div className="grid gap-2 text-xs sm:grid-cols-2">
          <div className="rounded-xl border border-[#E2E8F0] p-3">
            <span className="text-[#64748B]">Received From</span>
            <div className="mt-0.5 font-bold text-[#0F172A]">{receipt.responsiblePartyName}</div>
            <div className="text-[#64748B]">{receipt.responsiblePartyType}</div>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] p-3">
            <span className="text-[#64748B]">Invoice &amp; Service</span>
            <div className="mt-0.5 font-bold text-[#0F172A]">
              {receipt.invoiceNumber} • {receipt.serviceCategory}
            </div>
            {receipt.registrationReference && (
              <div className="text-[#64748B]">Ref: {receipt.registrationReference}</div>
            )}
          </div>
          <div className="rounded-xl border border-[#E2E8F0] p-3">
            <span className="text-[#64748B]">Balance Breakdown</span>
            <div className="mt-0.5 flex justify-between">
              <span>Previous Balance:</span>
              <span className="font-semibold">{formatBdtFromPaisa(receipt.previousBalancePaisa)}</span>
            </div>
            <div className="flex justify-between text-[#EF4444]">
              <span>Remaining Due:</span>
              <span className="font-extrabold">{formatBdtFromPaisa(receipt.remainingBalancePaisa)}</span>
            </div>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] p-3">
            <span className="text-[#64748B]">Method &amp; Collector</span>
            <div className="mt-0.5 font-bold text-[#0F172A]">
              {receipt.paymentMethod}
              {receipt.accountDestination ? ` • ${receipt.accountDestination}` : ""}
            </div>
            <div className="text-[#64748B]">
              Txn: {receipt.transactionReference || "-"} | By: {receipt.receivedByName}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-[#E2E8F0] pt-4">
          <Button type="button" variant="outline" onClick={handleDownloadPdf}>
            <Download className="h-4 w-4" />
            <span>Download PDF</span>
          </Button>
          <Button type="button" onClick={handlePrint}>
            <Printer className="h-4 w-4" />
            <span>Print A4 Receipt</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
