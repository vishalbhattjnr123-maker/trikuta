import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/apiHelpers";
import Transaction from "@/models/Transaction";

export async function GET() {
  try {
    await connectDB();
    await requireAdmin();
    const transactions = await Transaction.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return NextResponse.json({ transactions });
  } catch (err) {
    return handleApiError(err, "Unable to load transactions.");
  }
}
