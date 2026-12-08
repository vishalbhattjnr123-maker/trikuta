import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import {
  createRazorpayClient,
  verifyRazorpayPaymentSignature,
} from "@/lib/razorpay";
import { finalizeRazorpayOrder } from "@/lib/orderFulfillment";
import PaymentSession from "@/models/PaymentSession";
import Transaction from "@/models/Transaction";

const verifySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Incomplete payment verification payload." },
        { status: 400 }
      );
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      parsed.data;

    // 1. Verify HMAC-SHA256 signature using server secret
    const isValidSignature = verifyRazorpayPaymentSignature({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    });

    if (!isValidSignature) {
      await PaymentSession.updateOne(
        { razorpayOrderId: razorpay_order_id },
        {
          status: "failed",
          failureReason: "Invalid payment signature.",
        }
      );
      await Transaction.create({
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        amount: 0,
        currency: "INR",
        method: "razorpay",
        status: "failed",
        eventType: "signature.verification.failed",
        errorDescription: "Signature mismatch during verification.",
      });
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    // 2. Fetch authoritative payment record from Razorpay API
    const { client } = createRazorpayClient();
    const payment = await client.payments.fetch(razorpay_payment_id);

    if (payment.order_id !== razorpay_order_id) {
      return NextResponse.json(
        { error: "Payment does not match the initiated Razorpay order." },
        { status: 400 }
      );
    }

    if (payment.status !== "captured" && payment.status !== "authorized") {
      await PaymentSession.updateOne(
        { razorpayOrderId: razorpay_order_id },
        {
          status: "failed",
          failureReason: `Payment status is ${payment.status}`,
        }
      );
      return NextResponse.json(
        {
          error: `Payment was not completed (status: ${payment.status}).`,
        },
        { status: 400 }
      );
    }

    // 3. Create verified order idempotently
    const methodDetail = payment.wallet
      ? `${payment.method} (${payment.wallet})`
      : payment.vpa
        ? `upi (${payment.vpa})`
        : payment.bank
          ? `netbanking (${payment.bank})`
          : payment.method || "razorpay";

    const order = await finalizeRazorpayOrder({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      paymentMethodDetail: methodDetail,
      eventType: "payment.verified",
    });

    return NextResponse.json({
      verified: true,
      orderNumber: order.orderNumber,
      order,
    });
  } catch (err) {
    console.error("Razorpay verify error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Payment verification failed. Contact support if debited.",
      },
      { status: 500 }
    );
  }
}
