"use client";

import React, { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useStore } from "./StoreProvider";

export function NewsletterSection() {
  const { notify } = useStore();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to subscribe.");
      notify(data.message || "Thank you for subscribing.");
      setEmail("");
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Subscription failed.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-16 sm:py-20 bg-[#F2EBE0] border-t border-[#DFD5C7]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
        <p className="text-xs uppercase tracking-[0.18em] text-[#8C6239] font-semibold mb-3">
          Pantry Dispatch
        </p>
        <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#152B1F]">
          Notes on seasonal harvests and fresh batches
        </h2>
        <p className="mt-3 text-sm sm:text-base text-[#566159] max-w-xl mx-auto leading-relaxed">
          Join our quiet mailing list for fresh grain arrivals, storage notes,
          and everyday recipes—sent thoughtfully, never spam.
        </p>
        <form
          onSubmit={onSubmit}
          className="mt-7 flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email address"
            className="flex-1 px-4 py-3 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm text-[#1C231F] placeholder:text-[#8A8F85] focus:outline-none focus:border-[#152B1F]"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-[#152B1F] hover:bg-[#294D38] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            {loading ? "Joining..." : "Subscribe"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </section>
  );
}
