import React from "react";
import { connectDB } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import SiteSettings from "@/models/SiteSettings";
import { FALLBACK_SETTINGS } from "@/lib/fallbackData";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { CartDrawer } from "./CartDrawer";

export async function StoreShell({
  children,
}: {
  children: React.ReactNode;
}) {
  let settings = FALLBACK_SETTINGS;
  try {
    await connectDB();
    await ensureSeeded();
    const doc = await SiteSettings.findOne({ key: "main" }).lean();
    if (doc) settings = JSON.parse(JSON.stringify(doc));
  } catch {
    // Graceful fallback
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1C231F]">
      <SiteHeader
        announcementEnabled={settings?.announcementEnabled ?? true}
        announcementText={settings?.announcementText}
      />
      <CartDrawer freeShippingThreshold={settings?.freeShippingThreshold ?? 999} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} />
    </div>
  );
}
