import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import PaymentSession from "@/models/PaymentSession";
import Transaction from "@/models/Transaction";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      error_description,
      error_reason,
    } = body || {};

    if (razorpay_order_id) {
      const session = await PaymentSession.findOne({
        razorpayOrderId: razorpay_order_id,
      });

      if (session && session.status === "created") {
        session.status = "failed";
        session.failureReason =
          error_description || error_reason || "Payment failed or cancelled.";
        await session.save();

        await Transaction.create({
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: razorpay_payment_id,
          amount: session.totalAmount,
          currency: "INR",
          method: "razorpay",
          status: "failed",
          mode: session.mode,
          eventType: "payment.failed.client",
          customerEmail: session.customerInfo.email,
          errorDescription: session.failureReason,
        });
      }
    }

    return NextResponse.json({ recorded: true });
  } catch (err) {
    console.error("Payment failure record error:", err);
    return NextResponse.json({ recorded: false }, { status: 500 });
  }
}
