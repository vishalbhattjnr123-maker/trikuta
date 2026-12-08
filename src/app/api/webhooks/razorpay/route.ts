import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { finalizeRazorpayOrder } from "@/lib/orderFulfillment";
import PaymentSession from "@/models/PaymentSession";
import Transaction from "@/models/Transaction";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature") || "";

    const valid = verifyRazorpayWebhookSignature({ rawBody, signature });
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 400 }
      );
    }

    const event = JSON.parse(rawBody);
    const eventType: string = event.event || "";
    const paymentEntity = event.payload?.payment?.entity;
    const orderEntity = event.payload?.order?.entity;

    if (eventType === "payment.captured" || eventType === "order.paid") {
      const razorpayOrderId =
        paymentEntity?.order_id || orderEntity?.id || "";
      const razorpayPaymentId = paymentEntity?.id || "";

      if (razorpayOrderId && razorpayPaymentId) {
        const methodDetail = paymentEntity?.wallet
          ? `${paymentEntity.method} (${paymentEntity.wallet})`
          : paymentEntity?.vpa
            ? `upi (${paymentEntity.vpa})`
            : paymentEntity?.method || "razorpay";

        await finalizeRazorpayOrder({
          razorpayOrderId,
          razorpayPaymentId,
          paymentMethodDetail: methodDetail,
          eventType: `webhook.${eventType}`,
        });
      }
    } else if (eventType === "payment.failed" && paymentEntity?.order_id) {
      const session = await PaymentSession.findOne({
        razorpayOrderId: paymentEntity.order_id,
      });
      if (session && session.status === "created") {
        session.status = "failed";
        session.failureReason =
          paymentEntity.error_description || "Payment failed at gateway.";
        await session.save();
      }
      await Transaction.create({
        razorpayOrderId: paymentEntity.order_id,
        razorpayPaymentId: paymentEntity.id,
        amount: Math.round((paymentEntity.amount || 0) / 100),
        currency: paymentEntity.currency || "INR",
        method: paymentEntity.method || "razorpay",
        status: "failed",
        mode: session?.mode || "test",
        eventType: "webhook.payment.failed",
        customerEmail: paymentEntity.email,
        errorDescription: paymentEntity.error_description,
      });
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Razorpay webhook error:", err);
    return NextResponse.json(
      { error: "Webhook processing error." },
      { status: 500 }
    );
  }
}
