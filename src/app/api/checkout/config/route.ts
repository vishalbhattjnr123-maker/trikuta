import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import SiteSettings from "@/models/SiteSettings";
import { getRazorpayConfig } from "@/lib/razorpay";
import { FALLBACK_SETTINGS } from "@/lib/fallbackData";

export async function GET() {
  const rzp = getRazorpayConfig();
  try {
    await connectDB();
    await ensureSeeded();
    const settings = await SiteSettings.findOne({ key: "main" }).lean();

    return NextResponse.json({
      razorpayConfigured: rzp.isConfigured,
      razorpayMode: rzp.mode,
      keyId: rzp.keyId || null,
      codEnabled: settings?.codEnabled ?? true,
      freeShippingThreshold: settings?.freeShippingThreshold ?? 999,
      standardShippingCharge: settings?.standardShippingCharge ?? 79,
    });
  } catch {
    return NextResponse.json({
      razorpayConfigured: rzp.isConfigured,
      razorpayMode: rzp.mode,
      keyId: rzp.keyId || null,
      codEnabled: FALLBACK_SETTINGS.codEnabled,
      freeShippingThreshold: FALLBACK_SETTINGS.freeShippingThreshold,
      standardShippingCharge: FALLBACK_SETTINGS.standardShippingCharge,
    });
  }
}
