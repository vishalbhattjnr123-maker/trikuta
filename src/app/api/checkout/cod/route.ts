import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { calculateOrderTotals } from "@/lib/pricing";
import { generateOrderNumber } from "@/lib/format";
import SiteSettings from "@/models/SiteSettings";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Coupon from "@/models/Coupon";
import Transaction from "@/models/Transaction";

const addressSchema = z.object({
  fullName: z.string().trim().min(2),
  phone: z.string().trim().min(8),
  line1: z.string().trim().min(4),
  line2: z.string().trim().optional().default(""),
  city: z.string().trim().min(2),
  state: z.string().trim().min(2),
  pincode: z.string().trim().min(4),
  country: z.string().trim().default("India"),
});

const codSchema = z.object({
  customerInfo: z.object({
    name: z.string().trim().min(2),
    email: z.string().trim().email(),
    phone: z.string().trim().min(8),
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
    .min(1),
  couponCode: z.string().trim().optional(),
  notes: z.string().trim().max(500).optional().default(""),
});

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const settings = await SiteSettings.findOne({ key: "main" });
    if (settings && !settings.codEnabled) {
      return NextResponse.json(
        { error: "Cash on Delivery is currently disabled." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = codSchema.safeParse(body);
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

    for (const item of summary.items) {
      const updated = await Product.updateOne(
        {
          _id: item.productId,
          "variants.sku": item.sku,
          "variants.stock": { $gte: item.quantity },
        },
        { $inc: { "variants.$.stock": -item.quantity } }
      );
      if (updated.modifiedCount === 0) {
        return NextResponse.json(
          { error: `Insufficient stock for ${item.name} (${item.variantLabel}).` },
          { status: 409 }
        );
      }
    }

    if (summary.couponCode) {
      await Coupon.updateOne(
        { code: summary.couponCode },
        { $inc: { usedCount: 1 } }
      );
    }

    let orderNumber = generateOrderNumber();
    while (await Order.exists({ orderNumber })) {
      orderNumber = generateOrderNumber();
    }

    const billingAddress = parsed.data.sameAsShipping
      ? parsed.data.shippingAddress
      : parsed.data.billingAddress || parsed.data.shippingAddress;

    const order = await Order.create({
      orderNumber,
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
      paymentMethod: "cod",
      paymentMethodDetail: "Cash on Delivery",
      paymentStatus: "cod_pending",
      orderStatus: "placed",
      notes: parsed.data.notes,
      statusHistory: [
        {
          status: "placed",
          note: "Order placed with Cash on Delivery.",
          updatedAt: new Date(),
        },
      ],
    });

    await Transaction.create({
      razorpayOrderId: `COD-${orderNumber}`,
      orderId: order._id,
      orderNumber: order.orderNumber,
      amount: summary.totalAmount,
      currency: "INR",
      method: "cod",
      status: "cod",
      mode: "live",
      eventType: "cod.order.placed",
      customerEmail: parsed.data.customerInfo.email.toLowerCase(),
    });

    return NextResponse.json({ orderNumber: order.orderNumber, order }, { status: 201 });
  } catch (err) {
    console.error("COD checkout error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Unable to place Cash on Delivery order.",
      },
      { status: 400 }
    );
  }
}
