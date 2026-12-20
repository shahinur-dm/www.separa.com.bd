"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Plus, Search, Users, ExternalLink, X } from "lucide-react";
import { Button, Input } from "@/components/ui/primitives";
import { formatBdtFromPaisa } from "@/lib/finance/money";

interface AgentRow {
  _id: string;
  agentCode: string;
  name: string;
  companyName: string;
  phone: string;
  email: string;
  district: string;
  invoiceCount: number;
  linkedPassengersCount: number;
  totalBilledPaisa: number;
  totalPaidPaisa: number;
  totalOutstandingPaisa: number;
}

export function AgentsManagerClient() {
  const [items, setItems] = useState<AgentRow[]>([]);
  const [q, setQ] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", companyName: "", phone: "", email: "", district: "", address: "" });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/finance/agents${q ? `?q=${encodeURIComponent(q)}` : ""}`);
    if (res.ok) {
      const d = await res.json();
      setItems(d.items || []);
    }
  }, [q]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/admin/finance/agents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) {
      setShowAdd(false);
      setForm({ name: "", companyName: "", phone: "", email: "", district: "", address: "" });
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
            B2B Sub-Agent &amp; Partner Ledger
          </span>
          <h1 className="text-2xl font-extrabold text-[#08254A]">Agent Registry</h1>
          <p className="text-xs text-[#64748B]">
            Manage authorized sub-agents and view live receivable statements without double-counting direct passenger dues.
          </p>
        </div>
        <Button onClick={() => setShowAdd(true)}>
          <Plus className="h-4 w-4" />
          <span>Add Agent</span>
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search agent name, code, phone..."
          className="pl-9 text-xs"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((a) => (
          <div
            key={a._id}
            className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="rounded-md bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#2563EB]">
                    {a.agentCode}
                  </span>
                  <h2 className="mt-1.5 text-base font-extrabold text-[#08254A]">{a.name}</h2>
                  {a.companyName && <p className="text-xs text-[#64748B]">{a.companyName}</p>}
                </div>
                <Users className="h-5 w-5 text-[#2563EB]" />
              </div>
              <div className="mt-2 text-xs text-[#64748B]">
                {a.phone} {a.district ? `• ${a.district}` : ""}
              </div>
            </div>

            <div className="mt-4 space-y-2 border-t border-[#E2E8F0] pt-3 text-xs">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Agent-Billed Invoices:</span>
                <span className="font-bold">{a.invoiceCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Linked Pilgrims:</span>
                <span className="font-bold">{a.linkedPassengersCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Outstanding Balance:</span>
                <span className="font-extrabold text-[#EF4444]">
                  {formatBdtFromPaisa(a.totalOutstandingPaisa)}
                </span>
              </div>
              <Link
                href={`/admin/finance/due-list?groupBy=agent&agentId=${a._id}`}
                className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#F4F7FC] py-2 font-bold text-[#2563EB] hover:bg-[#EFF6FF]"
              >
                <span>View Agent Statement</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#08254A]/60 p-4">
          <form onSubmit={handleCreate} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-base font-extrabold text-[#08254A]">Register New Agent</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="text-[#64748B]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <Input required placeholder="Agent Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Input placeholder="Agency / Company Name" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
              <Input required placeholder="Phone / WhatsApp *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <Input type="email" placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <Input placeholder="District / Zone" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} />
              <Input placeholder="Office Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save Agent"}</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
