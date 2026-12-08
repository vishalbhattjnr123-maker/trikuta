import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/apiHelpers";
import Order from "@/models/Order";

export async function GET() {
  try {
    await connectDB();
    await requireAdmin();
    const orders = await Order.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ orders });
  } catch (err) {
    return handleApiError(err, "Unable to fetch orders.");
  }
}
