"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Download,
  Check,
  AlertCircle,
  X,
  Image as ImageIcon,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";
import { INQUIRY_STATUSES } from "@/models/shared";
import type { ModuleSchema, FieldDef } from "@/lib/admin-module-schemas";
import { Badge, Button, Input, Select, Textarea } from "@/components/ui/primitives";
import { MediaPickerModal } from "./MediaPickerModal";

function buildEmptyRecord(fields: FieldDef[], defaults?: Record<string, string>): Record<string, unknown> {
  const obj: Record<string, unknown> = { ...(defaults || {}) };
  for (const f of fields) {
    if (f.key in obj) continue;
    if (f.type === "localized-text" || f.type === "localized-textarea") obj[f.key] = { en: "", bn: "" };
    else if (f.type === "localized-list") obj[f.key] = { en: [], bn: [] };
    else if (f.type === "number") obj[f.key] = 0;
    else if (f.type === "boolean") obj[f.key] = f.key === "isPublished" || f.key === "isActive";
    else if (f.type === "select" && f.options?.[0]) obj[f.key] = f.options[0].value;
    else if (f.type === "status") obj[f.key] = "New";
    else obj[f.key] = "";
  }
  return obj;
}

function renderCellValue(item: Record<string, unknown>, field: FieldDef): React.ReactNode {
  const val = item[field.key];
  if (val === null || val === undefined) return "—";
  if (field.type === "localized-text" || field.type === "localized-textarea") {
    const loc = val as { en?: string; bn?: string };
    return (
      <div>
        <div className="font-semibold text-[#0F172A]">{loc.en || "—"}</div>
        {loc.bn && <div className="text-[11px] text-[#64748B]">{loc.bn}</div>}
      </div>
    );
  }
  if (field.type === "image") {
    const src = String(val);
    return src ? (
      <div className="relative h-10 w-16 overflow-hidden rounded-lg border border-[#E2E8F0]">
        <Image src={src} alt={field.label} fill sizes="64px" unoptimized className="object-cover" />
      </div>
    ) : (
      "—"
    );
  }
  if (field.type === "boolean") {
    return val ? <Badge variant="success">Yes</Badge> : <Badge variant="neutral">No</Badge>;
  }
  if (field.type === "status") {
    const s = String(val);
    const variant =
      s === "Confirmed" || s === "Completed"
        ? "success"
        : s === "Cancelled" || s === "Rejected"
          ? "danger"
          : s === "New"
            ? "blue"
            : "warning";
    return <Badge variant={variant}>{s}</Badge>;
  }
  return String(val);
}

export function ResourceCrudManager({ schema }: { schema: ModuleSchema }) {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState<Record<string, unknown> | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [mediaFieldKey, setMediaFieldKey] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "50",
      });
      if (search.trim()) params.set("q", search.trim());
      if (schema.defaultFilter) {
        for (const [k, v] of Object.entries(schema.defaultFilter)) {
          params.set(k, v);
        }
      }
      const res = await fetch(`/api/admin/resource/${schema.resource}?${params.toString()}`);
      const data = await res.json();
      if (res.ok) {
        setItems(data.items || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      } else {
        setError(data.error || "Failed to load records");
      }
    } catch {
      setError("Network error loading records");
    } finally {
      setLoading(false);
    }
  }, [schema.resource, schema.defaultFilter, page, search]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    setSaving(true);
    setError(null);
    try {
      const id = String(editingItem._id || "");
      const url = isCreating
        ? `/api/admin/resource/${schema.resource}`
        : `/api/admin/resource/${schema.resource}/${id}`;
      const method = isCreating ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingItem),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Save failed");
      } else {
        setEditingItem(null);
        setIsCreating(false);
        showToast(isCreating ? "Created successfully" : "Updated successfully");
        await fetchItems();
      }
    } catch {
      setError("Network error saving record");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    const res = await fetch(`/api/admin/resource/${schema.resource}/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Deleted record");
      fetchItems();
    } else {
      const d = await res.json().catch(() => ({}));
      setError(d.error || "Delete failed");
    }
  };

  const handleTogglePublish = async (item: Record<string, unknown>) => {
    const key = "isPublished" in item ? "isPublished" : "isActive";
    const res = await fetch(`/api/admin/resource/${schema.resource}/${String(item._id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [key]: !item[key] }),
    });
    if (res.ok) {
      showToast("Visibility updated");
      fetchItems();
    }
  };

  const handleQuickStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/admin/resource/${schema.resource}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast(`Status updated to ${status}`);
      fetchItems();
    }
  };

  const handlePrivateDocDownload = async (docId: string) => {
    const res = await fetch(`/api/admin/private-docs/${docId}?mode=token`);
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Cannot generate secure download link");
      return;
    }
    window.open(data.downloadUrl, "_blank", "noopener,noreferrer");
  };

  const tableFields = schema.fields.filter((f) => f.showInTable);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[#062B5B]">{schema.title}</h1>
          <p className="text-sm text-[#64748B]">{schema.description}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {schema.canExport && (
            <a
              href={`/api/admin/export/${schema.resource}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-4 text-xs font-bold text-[#062B5B] hover:bg-[#EFF6FF]"
            >
              <Download className="h-4 w-4 text-[#0057D9]" />
              <span>Export CSV</span>
            </a>
          )}
          {schema.canCreate && (
            <Button
              onClick={() => {
                setIsCreating(true);
                setEditingItem(buildEmptyRecord(schema.fields, schema.defaultFilter));
              }}
              data-testid={`admin-create-${schema.resource}`}
            >
              <Plus className="h-4 w-4" />
              <span>Add New</span>
            </Button>
          )}
        </div>
      </div>

      {/* Search & Stats Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-3 h-4 w-4 text-[#64748B]" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search records..."
            className="pl-9"
          />
        </div>
        <div className="text-xs font-semibold text-[#64748B]">
          Total Records: <strong className="text-[#062B5B]">{total}</strong>
        </div>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
          <Check className="h-4 w-4" />
          <span>{toast}</span>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-[#EFF6FF] text-xs font-bold uppercase text-[#062B5B]">
            <tr>
              {tableFields.map((f) => (
                <th key={f.key} className="px-4 py-3.5">{f.label}</th>
              ))}
              {schema.privateDocField && <th className="px-4 py-3.5">Private Docs</th>}
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {loading ? (
              <tr>
                <td colSpan={tableFields.length + 2} className="px-4 py-10 text-center text-[#64748B]">
                  Loading records...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={tableFields.length + 2} className="px-4 py-10 text-center text-[#64748B]">
                  No records found.
                </td>
              </tr>
            ) : (
              items.map((item) => {
                const id = String(item._id);
                const docField = schema.privateDocField ? item[schema.privateDocField] : null;
                const docIds = Array.isArray(docField)
                  ? (docField as string[])
                  : docField
                    ? [String(docField)]
                    : [];

                return (
                  <tr key={id} className="hover:bg-[#EFF6FF]/35">
                    {tableFields.map((f) => (
                      <td key={f.key} className="px-4 py-3.5">
                        {f.type === "status" ? (
                          <Select
                            value={String(item.status || "New")}
                            onChange={(e) => handleQuickStatus(id, e.target.value)}
                            className="h-8 w-32 text-xs"
                          >
                            {INQUIRY_STATUSES.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </Select>
                        ) : (
                          renderCellValue(item, f)
                        )}
                      </td>
                    ))}

                    {schema.privateDocField && (
                      <td className="px-4 py-3.5">
                        {docIds.length === 0 ? (
                          <span className="text-xs text-[#64748B]">None</span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {docIds.map((docId, i) => (
                              <button
                                key={docId}
                                type="button"
                                onClick={() => handlePrivateDocDownload(docId)}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#EFF6FF] px-2 py-1 text-[11px] font-bold text-[#0057D9] hover:bg-[#DBEAFE]"
                              >
                                <Lock className="h-3 w-3" />
                                <span>Doc {i + 1}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </td>
                    )}

                    <td className="px-4 py-3.5 text-right">
                      <div className="flex justify-end gap-1.5">
                        {schema.hasPublishToggle && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleTogglePublish(item)}
                            className="h-8 px-2"
                            title="Toggle Publish"
                          >
                            {item.isPublished || item.isActive ? (
                              <Eye className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                            )}
                          </Button>
                        )}
                        {schema.resource !== "activity-logs" && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              setIsCreating(false);
                              setEditingItem(structuredClone(item));
                            }}
                            className="h-8 px-2.5 text-xs"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </Button>
                        )}
                        {schema.canDelete && !Boolean(item.isMandatory) && (
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => handleDelete(id)}
                            className="h-8 px-2"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        {Boolean(item.isMandatory) && (
                          <span
                            title="Mandatory primary service cannot be deleted"
                            className="inline-flex h-8 items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2 text-[#64748B]"
                          >
                            <Lock className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-xs font-semibold text-[#64748B]">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      {/* Create / Edit Modal */}
      {editingItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[75] flex items-center justify-center overflow-y-auto bg-[#062B5B]/60 p-4"
        >
          <form
            onSubmit={handleSave}
            className="my-8 flex max-h-[88vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
              <h2 className="text-lg font-extrabold text-[#062B5B]">
                {isCreating ? `Create ${schema.title}` : `Edit ${schema.title}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-lg p-1 text-[#64748B] hover:bg-[#EFF6FF]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-6">
              {schema.fields.map((field) => {
                const val = editingItem[field.key];

                if (field.type === "localized-text" || field.type === "localized-textarea") {
                  const obj = (val as { en?: string; bn?: string }) || { en: "", bn: "" };
                  const InputComp = field.type === "localized-textarea" ? Textarea : Input;
                  return (
                    <div key={field.key} className="grid gap-3 rounded-xl border border-[#E2E8F0] bg-slate-50/60 p-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#062B5B]">
                          {field.label} (EN) {field.required && "*"}
                        </label>
                        <InputComp
                          required={field.required}
                          value={obj.en || ""}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              [field.key]: { ...obj, en: e.target.value },
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#062B5B]">
                          {field.label} (BN)
                        </label>
                        <InputComp
                          value={obj.bn || ""}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              [field.key]: { ...obj, bn: e.target.value },
                            })
                          }
                        />
                      </div>
                    </div>
                  );
                }

                if (field.type === "localized-list") {
                  const obj = (val as { en?: string[]; bn?: string[] }) || { en: [], bn: [] };
                  return (
                    <div key={field.key} className="grid gap-3 rounded-xl border border-[#E2E8F0] bg-slate-50/60 p-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#062B5B]">
                          {field.label} (EN — one per line)
                        </label>
                        <Textarea
                          rows={3}
                          value={(obj.en || []).join("\n")}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              [field.key]: {
                                ...obj,
                                en: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                              },
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-[#062B5B]">
                          {field.label} (BN — one per line)
                        </label>
                        <Textarea
                          rows={3}
                          value={(obj.bn || []).join("\n")}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              [field.key]: {
                                ...obj,
                                bn: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                              },
                            })
                          }
                        />
                      </div>
                    </div>
                  );
                }

                if (field.type === "boolean") {
                  return (
                    <label key={field.key} className="flex items-center gap-2.5 text-sm font-semibold">
                      <input
                        type="checkbox"
                        checked={Boolean(val)}
                        onChange={(e) =>
                          setEditingItem({ ...editingItem, [field.key]: e.target.checked })
                        }
                        className="h-4 w-4 accent-[#0057D9]"
                      />
                      <span>{field.label}</span>
                    </label>
                  );
                }

                if (field.type === "image") {
                  return (
                    <div key={field.key}>
                      <label className="mb-1 block text-xs font-bold text-[#062B5B]">{field.label}</label>
                      <div className="flex gap-2">
                        <Input
                          value={String(val || "")}
                          onChange={(e) =>
                            setEditingItem({ ...editingItem, [field.key]: e.target.value })
                          }
                          placeholder="/images/demo/... or /api/media/..."
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => setMediaFieldKey(field.key)}
                        >
                          <ImageIcon className="h-4 w-4" />
                          <span>Library</span>
                        </Button>
                      </div>
                    </div>
                  );
                }

                if (field.type === "select" || field.type === "status") {
                  const opts =
                    field.type === "status"
                      ? INQUIRY_STATUSES.map((s) => ({ value: s, label: s }))
                      : field.options || [];
                  return (
                    <div key={field.key}>
                      <label className="mb-1 block text-xs font-bold text-[#062B5B]">{field.label}</label>
                      <Select
                        value={String(val || "")}
                        onChange={(e) =>
                          setEditingItem({ ...editingItem, [field.key]: e.target.value })
                        }
                      >
                        {opts.map((o) => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </Select>
                    </div>
                  );
                }

                if (field.type === "textarea") {
                  return (
                    <div key={field.key}>
                      <label className="mb-1 block text-xs font-bold text-[#062B5B]">{field.label}</label>
                      <Textarea
                        value={String(val || "")}
                        onChange={(e) =>
                          setEditingItem({ ...editingItem, [field.key]: e.target.value })
                        }
                      />
                    </div>
                  );
                }

                if (field.type === "date") {
                  const dateStr = val ? String(val).slice(0, 10) : "";
                  return (
                    <div key={field.key}>
                      <label className="mb-1 block text-xs font-bold text-[#062B5B]">
                        {field.label} {field.required && "*"}
                      </label>
                      <Input
                        type="date"
                        required={field.required}
                        value={dateStr}
                        onChange={(e) =>
                          setEditingItem({
                            ...editingItem,
                            [field.key]: e.target.value ? `${e.target.value}T00:00:00.000Z` : null,
                          })
                        }
                      />
                    </div>
                  );
                }

                return (
                  <div key={field.key}>
                    <label className="mb-1 block text-xs font-bold text-[#062B5B]">
                      {field.label} {field.required && "*"}
                    </label>
                    <Input
                      type={field.type === "number" ? "number" : "text"}
                      required={field.required}
                      value={val === undefined || val === null ? "" : String(val)}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          [field.key]: field.type === "number" ? Number(e.target.value) : e.target.value,
                        })
                      }
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-3 border-t border-[#E2E8F0] px-6 py-4">
              <Button type="button" variant="outline" onClick={() => setEditingItem(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving} data-testid={`admin-save-${schema.resource}`}>
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </div>
      )}

      <MediaPickerModal
        open={!!mediaFieldKey}
        onClose={() => setMediaFieldKey(null)}
        onSelect={(url) => {
          if (mediaFieldKey && editingItem) {
            setEditingItem({ ...editingItem, [mediaFieldKey]: url });
          }
        }}
      />
    </div>
  );
}
