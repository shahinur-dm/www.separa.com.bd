"use client";

import { useState } from "react";
import Image from "next/image";
import { Lock, AlertCircle, ShieldCheck, Eye, EyeOff } from "lucide-react";
import { Button, Input } from "@/components/ui/primitives";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
      } else {
        // Hard navigation ensures freshly set HttpOnly session cookie is sent immediately on next request
        window.location.assign("/admin");
      }
    } catch {
      setError("Unable to reach authentication service.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#062B5B] to-[#0057D9] p-4">
      <div className="w-full max-w-md rounded-3xl border border-white/20 bg-white p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <Image
            src="/images/brand/shukran-separa-logo.png"
            alt="Shukran Air International & SEPARA Overseas"
            width={239}
            height={111}
            priority
            className="h-14 w-auto object-contain"
          />
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#0057D9]">
            <ShieldCheck className="h-4 w-4" />
            <span>Administrative Control Panel</span>
          </div>
          <h1 className="mt-3 text-2xl font-extrabold text-[#062B5B]">Admin Sign In</h1>
          <p className="mt-1 text-xs text-[#64748B]">
            Authorized staff only. Sessions are protected by HTTP-only secure cookies.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Admin Email</label>
            <Input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Password</label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="pr-10"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" disabled={loading} size="lg" className="w-full" data-testid="admin-login-submit">
            <Lock className="h-4 w-4" />
            <span>{loading ? "Signing In..." : "Sign In to Admin"}</span>
          </Button>
        </form>
      </div>
    </div>
  );
}
