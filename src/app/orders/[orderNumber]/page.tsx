import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CheckCircle2, Package, Truck, MapPin, CreditCard } from "lucide-react";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import { StoreShell } from "@/components/StoreShell";
import { formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";

const STEPS = ["placed", "confirmed", "packed", "shipped", "delivered"] as const;

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  await connectDB();
  const { orderNumber } = await params;
  const orderDoc = await Order.findOne({
    orderNumber: decodeURIComponent(orderNumber),
  }).lean();

  if (!orderDoc) {
    notFound();
  }

  const order = JSON.parse(JSON.stringify(orderDoc));
  const currentStepIdx = STEPS.indexOf(order.orderStatus);

  return (
    <StoreShell>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        {/* Confirmation Banner */}
        <div className="bg-white border border-[#E6DCCF] rounded-sm p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#294D38]">
              <CheckCircle2 className="w-4 h-4" />
              Order {order.orderStatus === "cancelled" ? "Cancelled" : "Confirmed"}
            </div>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#152B1F]">
              Thank you, {order.customerInfo.name.split(" ")[0]}
            </h1>
            <p className="text-sm text-[#566159]">
              Order <strong className="text-[#152B1F]">{order.orderNumber}</strong>{" "}
              placed on{" "}
              {new Date(order.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs uppercase tracking-wider text-[#566159]">
              Total Amount
            </p>
            <p className="text-2xl font-semibold text-[#152B1F]">
              {formatINR(order.totalAmount)}
            </p>
            <span className="inline-block mt-1 px-2.5 py-0.5 text-[11px] font-medium bg-[#F2EBE0] text-[#152B1F] rounded-xs uppercase">
              {order.paymentStatus === "paid"
                ? "Paid Online"
                : order.paymentStatus === "cod_pending"
                  ? "Cash on Delivery"
                  : order.paymentStatus}
            </span>
          </div>
        </div>

        {/* Tracking Timeline */}
        {order.orderStatus !== "cancelled" && (
          <div className="bg-white border border-[#E6DCCF] rounded-sm p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#152B1F] flex items-center gap-2">
                <Truck className="w-5 h-5 text-[#8C6239]" />
                Order Tracking
              </h2>
              {order.trackingNumber && (
                <span className="text-xs bg-[#F2EBE0] px-3 py-1 rounded-sm text-[#152B1F]">
                  {order.trackingCarrier ? `${order.trackingCarrier}: ` : "AWB: "}
                  <strong>{order.trackingNumber}</strong>
                </span>
              )}
            </div>

            <div className="grid grid-cols-5 gap-2">
              {STEPS.map((step, idx) => {
                const reached = idx <= currentStepIdx;
                return (
                  <div key={step} className="flex flex-col items-center text-center">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold mb-2 ${
                        reached
                          ? "bg-[#152B1F] text-[#FAF7F2]"
                          : "bg-[#EFE8DC] text-[#8A8F85]"
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <span
                      className={`text-[11px] sm:text-xs capitalize ${
                        reached ? "font-semibold text-[#152B1F]" : "text-[#8A8F85]"
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Items & Addresses */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-7 bg-white border border-[#E6DCCF] rounded-sm p-6 space-y-4">
            <h2 className="font-serif-editorial text-2xl font-semibold text-[#152B1F] flex items-center gap-2">
              <Package className="w-5 h-5 text-[#8C6239]" />
              Items Ordered
            </h2>
            <div className="divide-y divide-[#EFE8DC]">
              {order.items.map(
                (
                  item: {
                    slug: string;
                    image: string;
                    name: string;
                    variantLabel: string;
                    quantity: number;
                    subtotal: number;
                  },
                  idx: number
                ) => (
                  <div key={idx} className="py-3 flex items-center gap-4">
                    <div className="relative w-14 h-16 bg-[#F2EBE0] rounded-sm overflow-hidden shrink-0">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${item.slug}`}
                        className="text-sm font-medium text-[#152B1F] hover:text-[#8C6239]"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-[#566159]">
                        {item.variantLabel} × {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-[#152B1F]">
                      {formatINR(item.subtotal)}
                    </span>
                  </div>
                )
              )}
            </div>

            <div className="pt-4 border-t border-[#EFE8DC] space-y-1.5 text-sm">
              <div className="flex justify-between text-[#566159]">
                <span>Subtotal</span>
                <span>{formatINR(order.subtotal)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-[#294D38]">
                  <span>Discount ({order.couponCode})</span>
                  <span>-{formatINR(order.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#566159]">
                <span>Shipping</span>
                <span>
                  {order.shippingCharge === 0
                    ? "Complimentary"
                    : formatINR(order.shippingCharge)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#DFD5C7] font-semibold text-[#152B1F]">
                <span>Total Paid</span>
                <span>{formatINR(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-5 space-y-6">
            <div className="bg-white border border-[#E6DCCF] rounded-sm p-6 space-y-2">
              <h3 className="text-xs uppercase tracking-[0.14em] text-[#8C6239] font-semibold flex items-center gap-1.5">
                <MapPin className="w-4 h-4" /> Shipping Address
              </h3>
              <p className="text-sm font-semibold text-[#152B1F]">
                {order.shippingAddress.fullName}
              </p>
              <p className="text-xs text-[#566159] leading-relaxed">
                {order.shippingAddress.line1}
                {order.shippingAddress.line2
                  ? `, ${order.shippingAddress.line2}`
                  : ""}
                <br />
                {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                {order.shippingAddress.pincode}
                <br />
                Phone: {order.shippingAddress.phone}
              </p>
            </div>

            <div className="bg-white border border-[#E6DCCF] rounded-sm p-6 space-y-2">
              <h3 className="text-xs uppercase tracking-[0.14em] text-[#8C6239] font-semibold flex items-center gap-1.5">
                <CreditCard className="w-4 h-4" /> Payment Details
              </h3>
              <p className="text-sm text-[#152B1F] font-medium">
                {order.paymentMethod === "razorpay"
                  ? `Razorpay (${order.paymentMethodDetail || "Online"})`
                  : "Cash on Delivery"}
              </p>
              {order.razorpayPaymentId && (
                <p className="text-xs text-[#566159] break-all">
                  Payment ID: {order.razorpayPaymentId}
                </p>
              )}
              {order.razorpayOrderId && (
                <p className="text-xs text-[#566159] break-all">
                  Gateway Order: {order.razorpayOrderId}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 justify-center pt-2">
          <Link
            href="/shop"
            className="px-6 py-3 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm"
          >
            Continue Shopping
          </Link>
          <Link
            href="/account"
            className="px-6 py-3 border border-[#152B1F] text-[#152B1F] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm"
          >
            View All Orders
          </Link>
        </div>
      </div>
    </StoreShell>
  );
}
