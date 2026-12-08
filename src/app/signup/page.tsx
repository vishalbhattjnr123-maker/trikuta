"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CartDrawer } from "@/components/CartDrawer";
import { useStore } from "@/components/StoreProvider";

export default function SignupPage() {
  const router = useRouter();
  const { refreshUser, notify } = useStore();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to create account.");
      await refreshUser();
      notify("Account created! Welcome to Trikuta Naturals.");
      router.push("/account");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <SiteHeader />
      <CartDrawer />
      <main className="flex-1 flex items-center justify-center px-4 py-14">
        <div className="max-w-md w-full mx-auto bg-white border border-[#E6DCCF] rounded-sm p-7 sm:p-9 shadow-sm">
          <p className="text-xs uppercase tracking-[0.16em] text-[#8C6239] font-semibold mb-1">
            Join Trikuta Naturals
          </p>
          <h1 className="font-serif-editorial text-3xl font-semibold text-[#152B1F] mb-6">
            Create Your Account
          </h1>

          {error && (
            <div className="mb-4 p-3 bg-[#FDF2F2] border border-[#E5B8B8] text-xs text-[#7A2724] rounded-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#152B1F] mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#152B1F] mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#152B1F] mb-1">
                Mobile Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Optional 10-digit number"
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#152B1F] mb-1">
                Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#152B1F] hover:bg-[#294D38] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm transition-colors disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 pt-5 border-t border-[#EFE8DC] text-center text-xs text-[#566159]">
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-[#152B1F] underline">
              Sign in
            </Link>
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
