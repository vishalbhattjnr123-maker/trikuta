import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/apiHelpers";
import ContactMessage from "@/models/ContactMessage";

export async function GET() {
  try {
    await connectDB();
    await requireAdmin();
    const messages = await ContactMessage.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return NextResponse.json({ messages });
  } catch (err) {
    return handleApiError(err, "Unable to load contact messages.");
  }
}
