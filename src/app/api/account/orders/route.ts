import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import Order from "@/models/Order";

export async function GET() {
  try {
    const user = await requireUser();
    const orders = await Order.find({
      $or: [{ user: user._id }, { "customerInfo.email": user.email }],
    })
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ orders });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
