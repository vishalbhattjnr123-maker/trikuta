import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/apiHelpers";
import SiteSettings from "@/models/SiteSettings";
import { getRazorpayConfig } from "@/lib/razorpay";

export async function GET() {
  try {
    await connectDB();
    await requireAdmin();
    const settings = await SiteSettings.findOne({ key: "main" }).lean();
    const rzp = getRazorpayConfig();
    return NextResponse.json({
      settings,
      razorpay: {
        mode: rzp.mode,
        isConfigured: rzp.isConfigured,
        hasWebhookSecret: Boolean(rzp.webhookSecret),
      },
    });
  } catch (err) {
    return handleApiError(err, "Unable to load settings.");
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await connectDB();
    await requireAdmin();
    const body = await req.json();

    const settings = await SiteSettings.findOneAndUpdate(
      { key: "main" },
      { $set: body },
      { new: true, upsert: true }
    );

    return NextResponse.json({ settings });
  } catch (err) {
    return handleApiError(err, "Unable to update settings.");
  }
}
