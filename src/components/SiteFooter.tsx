"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, ArrowRight } from "lucide-react";
import { InstagramIcon, FacebookIcon } from "./SocialIcons";
import { BrandLogo } from "./BrandLogo";
import { useStore } from "./StoreProvider";
import { SiteSettingsDTO } from "@/types/store";

interface SiteFooterProps {
  settings?: Partial<SiteSettingsDTO> | null;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const { notify } = useStore();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to subscribe.");
      notify(data.message || "Subscribed successfully.");
      setEmail("");
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Subscription failed.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#152B1F] text-[#FAF7F2] border-t border-[#234232]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand column */}
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo variant="light" showTagline />
            <p className="text-sm text-[#D7CFC2] leading-relaxed max-w-sm pt-2">
              Thoughtfully cleaned, minimally processed pantry staples—grains,
              pulses, raw honey, cold-pressed oils, and whole spices packed in
              small batches.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href={settings?.instagramUrl || "https://instagram.com"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="p-2 border border-[#FAF7F2]/20 rounded-sm hover:border-[#C9A679] hover:text-[#C9A679] transition-colors"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a
                href={settings?.facebookUrl || "https://facebook.com"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="p-2 border border-[#FAF7F2]/20 rounded-sm hover:border-[#C9A679] hover:text-[#C9A679] transition-colors"
              >
                <FacebookIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Shop */}
          <div className="lg:col-span-2">
            <h3 className="text-xs uppercase tracking-[0.14em] text-[#C9A679] font-semibold mb-4">
              Pantry
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D7CFC2]">
              <li>
                <Link href="/shop" className="hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=heirloom-grains"
                  className="hover:text-white transition-colors"
                >
                  Heirloom Grains
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=mountain-pulses"
                  className="hover:text-white transition-colors"
                >
                  Mountain Pulses
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=cold-pressed-oils"
                  className="hover:text-white transition-colors"
                >
                  Cold-Pressed Oils
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=raw-forest-honey"
                  className="hover:text-white transition-colors"
                >
                  Raw Forest Honey
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=whole-spices"
                  className="hover:text-white transition-colors"
                >
                  Whole Spices
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Care */}
          <div className="lg:col-span-3">
            <h3 className="text-xs uppercase tracking-[0.14em] text-[#C9A679] font-semibold mb-4">
              Customer Care
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D7CFC2]">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  Our Story &amp; Philosophy
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-white transition-colors">
                  My Account &amp; Orders
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
            <div className="mt-5 space-y-2 text-xs text-[#D7CFC2]">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 shrink-0 text-[#C9A679] mt-0.5" />
                <span>
                  {settings?.businessAddress ||
                    "Trikuta Naturals, Residency Road, Jammu, J&K 180001"}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 shrink-0 text-[#C9A679]" />
                <span>{settings?.businessPhone || "+91 191 255 0148"}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0 text-[#C9A679]" />
                <span>
                  {settings?.businessEmail || "care@trikutanaturals.com"}
                </span>
              </p>
            </div>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-3">
            <h3 className="text-xs uppercase tracking-[0.14em] text-[#C9A679] font-semibold mb-4">
              Pantry Dispatch
            </h3>
            <p className="text-sm text-[#D7CFC2] mb-4 leading-relaxed">
              Receive seasonal harvest updates, fresh batch announcements, and
              pantry notes.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full px-3.5 py-2.5 bg-[#1D3929] border border-[#FAF7F2]/20 rounded-sm text-sm text-[#FAF7F2] placeholder:text-[#A9B4AB] focus:outline-none focus:border-[#C9A679]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 bg-[#C9A679] hover:bg-[#B58852] text-[#152B1F] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
              >
                {submitting ? "Subscribing..." : "Subscribe"}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#FAF7F2]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A9B4AB]">
          <p>
            &copy; {new Date().getFullYear()} Trikuta Naturals. All rights reserved.
          </p>
          <p className="tracking-wide">
            Secure payments via Razorpay (UPI, Cards, NetBanking) &amp; COD
          </p>
        </div>
      </div>
    </footer>
  );
}
