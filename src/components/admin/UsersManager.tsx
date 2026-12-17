"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Shield, Check, AlertCircle } from "lucide-react";
import { Badge, Button, Input, Select } from "@/components/ui/primitives";

interface UserDTO {
  _id: string;
  name: string;
  email: string;
  roleSlug: string;
  roleName: string;
  isActive: boolean;
}

interface RoleDTO {
  _id: string;
  name: string;
  slug: string;
  description: string;
  permissions: string[];
}

export function UsersManager() {
  const [users, setUsers] = useState<UserDTO[]>([]);
  const [roles, setRoles] = useState<RoleDTO[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roleSlug, setRoleSlug] = useState("content-manager");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = async () => {
    const res = await fetch("/api/admin/users");
    const d = await res.json();
    if (res.ok) {
      setUsers(d.items || []);
      setRoles(d.roles || []);
    } else {
      setErr(d.error || "Access denied");
    }
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, roleSlug, isActive: true }),
    });
    const d = await res.json();
    if (!res.ok) {
      setErr(d.error || "Failed to create user");
      return;
    }
    setMsg(`Created admin user ${d.item.email}`);
    setName("");
    setEmail("");
    setPassword("");
    load();
  };

  const toggleActive = async (u: UserDTO) => {
    await fetch(`/api/admin/users/${u._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !u.isActive }),
    });
    load();
  };

  const deleteUser = async (id: string) => {
    if (!window.confirm("Delete this admin account?")) return;
    const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const d = await res.json();
      setErr(d.error || "Delete failed");
    } else {
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#062B5B]">Admin Users &amp; Permissions</h1>
        <p className="text-sm text-[#64748B]">
          Create staff accounts, assign RBAC roles, and review role-level permissions.
        </p>
      </div>

      {err && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
          <AlertCircle className="h-4 w-4" />
          <span>{err}</span>
        </div>
      )}
      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
          <Check className="h-4 w-4" />
          <span>{msg}</span>
        </div>
      )}

      {/* Create Admin User */}
      <form onSubmit={handleCreate} className="grid gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:grid-cols-5">
        <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" />
        <Input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
        <Input required type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 8)" />
        <Select value={roleSlug} onChange={(e) => setRoleSlug(e.target.value)}>
          {roles.map((r) => (
            <option key={r.slug} value={r.slug}>{r.name}</option>
          ))}
        </Select>
        <Button type="submit">
          <Plus className="h-4 w-4" />
          <span>Create Admin</span>
        </Button>
      </form>

      {/* Users Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#EFF6FF] text-xs font-bold uppercase text-[#062B5B]">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {users.map((u) => (
              <tr key={u._id}>
                <td className="px-4 py-3 font-semibold">{u.name}</td>
                <td className="px-4 py-3 text-[#64748B]">{u.email}</td>
                <td className="px-4 py-3"><Badge variant="blue">{u.roleName}</Badge></td>
                <td className="px-4 py-3">
                  <button type="button" onClick={() => toggleActive(u)}>
                    <Badge variant={u.isActive ? "success" : "danger"}>
                      {u.isActive ? "Active" : "Disabled"}
                    </Badge>
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button size="sm" variant="danger" onClick={() => deleteUser(u._id)} className="h-8 px-2.5">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Role Permission Matrix */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <h2 className="mb-4 flex items-center gap-2 font-bold text-[#062B5B]">
          <Shield className="h-4 w-4 text-[#0057D9]" />
          <span>Role-Based Permission Matrix</span>
        </h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {roles.map((r) => (
            <div key={r._id} className="rounded-xl border border-[#E2E8F0] bg-[#EFF6FF]/40 p-4">
              <div className="font-bold text-[#062B5B]">{r.name}</div>
              <p className="mt-1 text-xs text-[#64748B]">{r.description}</p>
              <div className="mt-3 flex flex-wrap gap-1">
                {r.permissions.map((p) => (
                  <Badge key={p} variant="neutral" className="text-[10px]">{p}</Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
