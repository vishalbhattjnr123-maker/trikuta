import React from "react";
import type { Metadata } from "next";
import {
  Mail,
  Phone,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { InstagramIcon, FacebookIcon } from "@/components/SocialIcons";
import { connectDB } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import SiteSettings from "@/models/SiteSettings";
import { StoreShell } from "@/components/StoreShell";
import { ContactFormClient } from "@/components/ContactFormClient";
import { FALLBACK_SETTINGS } from "@/lib/fallbackData";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Reach Trikuta Naturals for order support, pantry inquiries, and store location details in Jammu.",
};

export default async function ContactPage() {
  let settings = FALLBACK_SETTINGS;
  try {
    await connectDB();
    await ensureSeeded();
    const settingsDoc = await SiteSettings.findOne({ key: "main" }).lean();
    if (settingsDoc) settings = JSON.parse(JSON.stringify(settingsDoc));
  } catch {
    // Fallback to static contact info if DB is unreachable
  }

  const email = settings?.businessEmail || "care@trikutanaturals.com";
  const phone = settings?.businessPhone || "+91 191 255 0148";
  const whatsapp = settings?.whatsappNumber || "919858000148";
  const address =
    settings?.businessAddress ||
    "Trikuta Naturals, Residency Road, Jammu, Jammu & Kashmir 180001";

  return (
    <StoreShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.16em] text-[#8C6239] font-semibold mb-2">
            Get in Touch
          </p>
          <h1 className="font-serif-editorial text-4xl sm:text-5xl font-semibold text-[#152B1F]">
            We&apos;d Love to Hear From You
          </h1>
          <p className="mt-3 text-base text-[#566159]">
            Questions about an order, pack sizes, or wholesale pantry
            requirements? Reach us directly by email, phone, WhatsApp, or the
            form below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#E6DCCF] rounded-sm p-6 sm:p-7 space-y-5">
              <div className="flex items-start gap-3.5">
                <Mail className="w-5 h-5 text-[#8C6239] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#566159]">
                    Business Email
                  </p>
                  <a
                    href={`mailto:${email}`}
                    className="text-sm font-semibold text-[#152B1F] hover:text-[#8C6239]"
                  >
                    {email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="w-5 h-5 text-[#8C6239] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#566159]">
                    Phone Support
                  </p>
                  <a
                    href={`tel:${phone.replace(/\s+/g, "")}`}
                    className="text-sm font-semibold text-[#152B1F] hover:text-[#8C6239]"
                  >
                    {phone}
                  </a>
                  <p className="text-xs text-[#566159]">
                    Mon – Sat, 10:00 AM – 6:30 PM IST
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-[#8C6239] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#566159]">
                    Business Address
                  </p>
                  <p className="text-sm text-[#152B1F] leading-relaxed">
                    {address}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#EFE8DC] flex flex-wrap gap-3">
                <a
                  href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(
                    "Hello Trikuta Naturals, I have a question regarding your products."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#152B1F] hover:bg-[#294D38] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider rounded-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat on WhatsApp
                </a>
                <a
                  href={settings?.instagramUrl || "https://instagram.com"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 border border-[#D4C8B8] rounded-sm text-[#152B1F] hover:bg-[#F2EBE0]"
                  aria-label="Instagram"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
                <a
                  href={settings?.facebookUrl || "https://facebook.com"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 border border-[#D4C8B8] rounded-sm text-[#152B1F] hover:bg-[#F2EBE0]"
                  aria-label="Facebook"
                >
                  <FacebookIcon className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Google Maps Integration */}
            <div className="bg-white border border-[#E6DCCF] rounded-sm overflow-hidden h-64">
              <iframe
                title="Trikuta Naturals Location Map"
                src="https://www.google.com/maps?q=Residency+Road+Jammu+Jammu+and+Kashmir&output=embed"
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <ContactFormClient />
          </div>
        </div>
      </div>
    </StoreShell>
  );
}
