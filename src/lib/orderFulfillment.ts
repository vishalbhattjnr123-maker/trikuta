import Order, { IOrder } from "@/models/Order";
import PaymentSession from "@/models/PaymentSession";
import Product from "@/models/Product";
import Coupon from "@/models/Coupon";
import Transaction from "@/models/Transaction";
import { generateOrderNumber } from "./format";

export async function finalizeRazorpayOrder(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature?: string;
  paymentMethodDetail?: string;
  eventType: string;
}): Promise<IOrder> {
  // 1. Idempotency check — prevent duplicate orders
  const existing = await Order.findOne({
    $or: [
      { razorpayOrderId: params.razorpayOrderId },
      { razorpayPaymentId: params.razorpayPaymentId },
    ],
  });
  if (existing) {
    return existing;
  }

  // 2. Load PaymentSession snapshot
  const session = await PaymentSession.findOne({
    razorpayOrderId: params.razorpayOrderId,
  });
  if (!session) {
    throw new Error("Payment session not found for this Razorpay order.");
  }

  // Double-check if another concurrent request already created the order
  if (session.orderId) {
    const linked = await Order.findById(session.orderId);
    if (linked) return linked;
  }

  // 3. Generate unique orderNumber
  let orderNumber = generateOrderNumber();
  while (await Order.exists({ orderNumber })) {
    orderNumber = generateOrderNumber();
  }

  // 4. Atomically decrement inventory
  for (const item of session.items) {
    await Product.updateOne(
      {
        _id: item.productId,
        "variants.sku": item.sku,
        "variants.stock": { $gte: item.quantity },
      },
      {
        $inc: { "variants.$.stock": -item.quantity },
      }
    );
  }

  // 5. Increment coupon usage if applied
  if (session.couponCode) {
    await Coupon.updateOne(
      { code: session.couponCode },
      { $inc: { usedCount: 1 } }
    );
  }

  // 6. Create verified Order
  let createdOrder: IOrder;
  try {
    createdOrder = await Order.create({
      orderNumber,
      user: session.user,
      customerInfo: session.customerInfo,
      shippingAddress: session.shippingAddress,
      billingAddress: session.billingAddress,
      items: session.items,
      subtotal: session.subtotal,
      discountAmount: session.discountAmount,
      couponCode: session.couponCode,
      shippingCharge: session.shippingCharge,
      totalAmount: session.totalAmount,
      paymentMethod: "razorpay",
      paymentMethodDetail: params.paymentMethodDetail || "razorpay",
      paymentStatus: "paid",
      orderStatus: "confirmed",
      razorpayOrderId: params.razorpayOrderId,
      razorpayPaymentId: params.razorpayPaymentId,
      razorpaySignature: params.razorpaySignature,
      paymentMode: session.mode,
      notes: session.notes || "",
      statusHistory: [
        {
          status: "placed",
          note: "Payment initiated via Razorpay.",
          updatedAt: session.createdAt,
        },
        {
          status: "confirmed",
          note: `Payment verified (${params.paymentMethodDetail || "online"}).`,
          updatedAt: new Date(),
        },
      ],
    });
  } catch (err: unknown) {
    // Handle race condition duplicate key on razorpayOrderId
    const raceOrder = await Order.findOne({
      razorpayOrderId: params.razorpayOrderId,
    });
    if (raceOrder) return raceOrder;
    throw err;
  }

  // 7. Update session & log transaction
  session.status = "paid";
  session.razorpayPaymentId = params.razorpayPaymentId;
  session.razorpaySignature = params.razorpaySignature;
  session.paymentMethodDetail = params.paymentMethodDetail;
  session.orderId = createdOrder._id;
  session.orderNumber = createdOrder.orderNumber;
  await session.save();

  await Transaction.create({
    razorpayOrderId: params.razorpayOrderId,
    razorpayPaymentId: params.razorpayPaymentId,
    orderId: createdOrder._id,
    orderNumber: createdOrder.orderNumber,
    amount: session.totalAmount,
    currency: session.currency,
    method: params.paymentMethodDetail || "razorpay",
    status: "captured",
    mode: session.mode,
    eventType: params.eventType,
    customerEmail: session.customerInfo.email,
  });

  return createdOrder;
}
