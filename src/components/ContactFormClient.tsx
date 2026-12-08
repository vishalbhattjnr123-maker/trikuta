"use client";

import React, { useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";
import { useStore } from "./StoreProvider";

export function ContactFormClient() {
  const { notify } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to send message.");
      setSent(true);
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
      notify("Message sent! Our team will get back to you shortly.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to send", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="bg-white border border-[#E6DCCF] rounded-sm p-8 text-center space-y-3">
        <CheckCircle2 className="w-10 h-10 text-[#294D38] mx-auto" />
        <h2 className="font-serif-editorial text-2xl font-semibold text-[#152B1F]">
          Thank You for Reaching Out
        </h2>
        <p className="text-sm text-[#566159]">
          Your message has been logged with our customer care team. We typically
          reply within one business day.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-2 px-5 py-2 border border-[#152B1F] text-xs font-semibold uppercase tracking-wider text-[#152B1F] rounded-sm"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#E6DCCF] rounded-sm p-6 sm:p-8 space-y-4"
    >
      <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#152B1F] mb-2">
        Send Us a Message
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#152B1F] mb-1">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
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
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#152B1F] mb-1">
            Phone Number
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Optional mobile number"
            className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#152B1F] mb-1">
            Subject *
          </label>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Order inquiry, bulk pantry, feedback..."
            className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#152B1F] mb-1">
          Message *
        </label>
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us how we can assist..."
          className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="px-7 py-3 bg-[#152B1F] hover:bg-[#294D38] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm inline-flex items-center gap-2 transition-colors disabled:opacity-60"
      >
        <Send className="w-4 h-4" />
        {submitting ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
