import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    await connectDB();
    const { orderNumber } = await context.params;
    const order = await Order.findOne({
      orderNumber: decodeURIComponent(orderNumber),
    }).lean();

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (err) {
    console.error("Order lookup error:", err);
    return NextResponse.json(
      { error: "Unable to load order details." },
      { status: 500 }
    );
  }
}
