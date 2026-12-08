import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import SiteSettings from "@/models/SiteSettings";
import { getRazorpayConfig } from "@/lib/razorpay";

export async function GET() {
  try {
    await connectDB();
    await ensureSeeded();
    const settings = await SiteSettings.findOne({ key: "main" }).lean();
    const rzp = getRazorpayConfig();

    return NextResponse.json({
      razorpayConfigured: rzp.isConfigured,
      razorpayMode: rzp.mode,
      keyId: rzp.keyId || null,
      codEnabled: settings?.codEnabled ?? true,
      freeShippingThreshold: settings?.freeShippingThreshold ?? 999,
      standardShippingCharge: settings?.standardShippingCharge ?? 79,
    });
  } catch (err) {
    console.error("Checkout config error:", err);
    return NextResponse.json(
      { error: "Unable to load checkout configuration." },
      { status: 500 }
    );
  }
}
