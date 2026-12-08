"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CartDrawer } from "@/components/CartDrawer";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [devResetUrl, setDevResetUrl] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    setDevResetUrl("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed.");
      setMessage(data.message);
      if (data.devResetUrl) setDevResetUrl(data.devResetUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <SiteHeader />
      <CartDrawer />
      <main className="flex-1 flex items-center justify-center px-4 py-14">
        <div className="max-w-md w-full bg-white border border-[#E6DCCF] rounded-sm p-7 sm:p-9">
          <h1 className="font-serif-editorial text-3xl font-semibold text-[#152B1F] mb-2">
            Reset Password
          </h1>
          <p className="text-sm text-[#566159] mb-6">
            Enter the email address associated with your account to generate a
            password reset link.
          </p>

          {error && (
            <div className="mb-4 p-3 bg-[#FDF2F2] border border-[#E5B8B8] text-xs text-[#7A2724] rounded-sm">
              {error}
            </div>
          )}

          {message && (
            <div className="mb-4 p-3.5 bg-[#F2F7F3] border border-[#BFD4C3] text-xs text-[#1D3929] rounded-sm space-y-2">
              <p>{message}</p>
              {devResetUrl && (
                <p>
                  Development reset link:{" "}
                  <Link href={devResetUrl} className="underline font-semibold break-all">
                    Click here to reset password
                  </Link>
                </p>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm"
            >
              {loading ? "Sending..." : "Send Reset Instructions"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#566159]">
            <Link href="/login" className="underline text-[#152B1F]">
              Back to Sign In
            </Link>
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
