import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/apiHelpers";
import Order from "@/models/Order";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();

    const order = await Order.findById(id);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (body.orderStatus && body.orderStatus !== order.orderStatus) {
      order.orderStatus = body.orderStatus;
      order.statusHistory.push({
        status: body.orderStatus,
        note: body.statusNote || `Order marked as ${body.orderStatus}.`,
        updatedAt: new Date(),
      });
    }
    if (body.paymentStatus) order.paymentStatus = body.paymentStatus;
    if (body.trackingNumber !== undefined)
      order.trackingNumber = body.trackingNumber;
    if (body.trackingCarrier !== undefined)
      order.trackingCarrier = body.trackingCarrier;

    await order.save();
    return NextResponse.json({ order });
  } catch (err) {
    return handleApiError(err, "Unable to update order.");
  }
}
