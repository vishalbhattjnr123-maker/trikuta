"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CartDrawer } from "@/components/CartDrawer";

function ResetForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to reset password.");
      router.push("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full bg-white border border-[#E6DCCF] rounded-sm p-7 sm:p-9">
      <h1 className="font-serif-editorial text-3xl font-semibold text-[#152B1F] mb-2">
        Choose a New Password
      </h1>
      <p className="text-sm text-[#566159] mb-6">
        Enter a new password for your Trikuta Naturals account.
      </p>

      {error && (
        <div className="mb-4 p-3 bg-[#FDF2F2] border border-[#E5B8B8] text-xs text-[#7A2724] rounded-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="New password (min 6 chars)"
          className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
        />
        <input
          type="password"
          required
          minLength={6}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="Confirm new password"
          className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm"
        >
          {loading ? "Updating..." : "Update Password"}
        </button>
      </form>

      <p className="mt-5 text-center text-xs">
        <Link href="/login" className="underline text-[#152B1F]">
          Back to Sign In
        </Link>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <SiteHeader />
      <CartDrawer />
      <main className="flex-1 flex items-center justify-center px-4 py-14">
        <Suspense fallback={<div>Loading...</div>}>
          <ResetForm />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
