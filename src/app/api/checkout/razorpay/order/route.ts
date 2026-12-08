import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { calculateOrderTotals } from "@/lib/pricing";
import { createRazorpayClient } from "@/lib/razorpay";
import PaymentSession from "@/models/PaymentSession";
import Transaction from "@/models/Transaction";

const addressSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required."),
  phone: z.string().trim().min(8, "Valid phone number is required."),
  line1: z.string().trim().min(4, "Street address is required."),
  line2: z.string().trim().optional().default(""),
  city: z.string().trim().min(2, "City is required."),
  state: z.string().trim().min(2, "State is required."),
  pincode: z.string().trim().min(4, "PIN code is required."),
  country: z.string().trim().default("India"),
});

const orderCreateSchema = z.object({
  customerInfo: z.object({
    name: z.string().trim().min(2, "Customer name is required."),
    email: z.string().trim().email("Valid email address is required."),
    phone: z.string().trim().min(8, "Valid phone number is required."),
  }),
  shippingAddress: addressSchema,
  billingAddress: addressSchema.optional(),
  sameAsShipping: z.boolean().default(true),
  items: z
    .array(
      z.object({
        productId: z.string(),
        variantSku: z.string(),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1, "Your cart is empty."),
  couponCode: z.string().trim().optional(),
  notes: z.string().trim().max(500).optional().default(""),
});

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const parsed = orderCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout details." },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();
    const summary = await calculateOrderTotals({
      items: parsed.data.items,
      couponCode: parsed.data.couponCode,
    });

    if (summary.totalAmount < 1) {
      return NextResponse.json(
        { error: "Order total must be at least ₹1." },
        { status: 400 }
      );
    }

    const { client, config } = createRazorpayClient();
    const receipt = `tn_rcpt_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
    const amountPaise = Math.round(summary.totalAmount * 100);

    const rzpOrder = await client.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt,
      notes: {
        customerEmail: parsed.data.customerInfo.email,
        customerName: parsed.data.customerInfo.name,
        couponCode: summary.couponCode || "",
        mode: config.mode,
      },
    });

    const billingAddress = parsed.data.sameAsShipping
      ? parsed.data.shippingAddress
      : parsed.data.billingAddress || parsed.data.shippingAddress;

    await PaymentSession.create({
      razorpayOrderId: rzpOrder.id,
      receipt,
      user: user?._id,
      customerInfo: {
        name: parsed.data.customerInfo.name,
        email: parsed.data.customerInfo.email.toLowerCase(),
        phone: parsed.data.customerInfo.phone,
      },
      shippingAddress: parsed.data.shippingAddress,
      billingAddress,
      items: summary.items,
      subtotal: summary.subtotal,
      discountAmount: summary.discountAmount,
      couponCode: summary.couponCode,
      shippingCharge: summary.shippingCharge,
      totalAmount: summary.totalAmount,
      currency: "INR",
      mode: config.mode,
      status: "created",
      notes: parsed.data.notes,
      expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
    });

    await Transaction.create({
      razorpayOrderId: rzpOrder.id,
      amount: summary.totalAmount,
      currency: "INR",
      method: "razorpay",
      status: "created",
      mode: config.mode,
      eventType: "razorpay.order.created",
      customerEmail: parsed.data.customerInfo.email.toLowerCase(),
    });

    return NextResponse.json({
      razorpayOrderId: rzpOrder.id,
      amount: amountPaise,
      currency: "INR",
      keyId: config.keyId,
      mode: config.mode,
      summary,
    });
  } catch (err) {
    console.error("Razorpay order creation error:", err);
    const msg =
      err instanceof Error ? err.message : "Unable to initiate payment.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
