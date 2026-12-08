"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag, Tag } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CartDrawer } from "@/components/CartDrawer";
import { formatINR } from "@/lib/format";

export default function CartPage() {
  const {
    cart,
    cartSubtotal,
    updateQuantity,
    removeFromCart,
    notify,
  } = useStore();

  const [freeThreshold, setFreeThreshold] = useState(999);
  const [stdShipping, setStdShipping] = useState(79);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    fetch("/api/checkout/config")
      .then((r) => r.json())
      .then((d) => {
        if (d.freeShippingThreshold) setFreeThreshold(d.freeShippingThreshold);
        if (d.standardShippingCharge !== undefined)
          setStdShipping(d.standardShippingCharge);
      })
      .catch(() => {});
  }, []);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplying(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponInput.trim(),
          subtotal: cartSubtotal,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid coupon.");
      setAppliedCoupon({
        code: data.code,
        discountAmount: data.discountAmount,
      });
      localStorage.setItem("trikuta_coupon_v1", data.code);
      notify(`Coupon ${data.code} applied (-${formatINR(data.discountAmount)}).`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Coupon invalid.", "error");
    } finally {
      setApplying(false);
    }
  };

  const discount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const afterDiscount = Math.max(0, cartSubtotal - discount);
  const shipping =
    afterDiscount === 0 || afterDiscount >= freeThreshold ? 0 : stdShipping;
  const total = afterDiscount + shipping;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1C231F]">
      <SiteHeader />
      <CartDrawer freeShippingThreshold={freeThreshold} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="border-b border-[#DFD5C7] pb-6 mb-8">
          <p className="text-xs uppercase tracking-[0.16em] text-[#8C6239] font-semibold mb-1">
            Pantry Bag
          </p>
          <h1 className="font-serif-editorial text-4xl font-semibold text-[#152B1F]">
            Shopping Cart
          </h1>
        </div>

        {cart.length === 0 ? (
          <div className="bg-white border border-[#E6DCCF] rounded-sm p-12 text-center max-w-lg mx-auto">
            <ShoppingBag className="w-10 h-10 text-[#8C6239] mx-auto mb-3 stroke-[1.4]" />
            <h2 className="font-serif-editorial text-2xl font-semibold text-[#152B1F] mb-2">
              Your cart is empty
            </h2>
            <p className="text-sm text-[#566159] mb-6">
              Add grains, pulses, raw honey, or cold-pressed oils to get started.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm"
            >
              Browse Shop <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Items Table */}
            <div className="lg:col-span-8 space-y-4">
              {cart.map((item) => (
                <div
                  key={item.variantSku}
                  className="bg-white border border-[#E6DCCF] rounded-sm p-4 sm:p-5 flex gap-4 sm:gap-6 items-center"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    className="relative w-20 h-24 sm:w-24 sm:h-28 bg-[#F2EBE0] rounded-sm overflow-hidden shrink-0 border border-[#E6DCCF]"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/products/${item.slug}`}
                      className="font-serif-editorial text-xl font-semibold text-[#152B1F] hover:text-[#8C6239] line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-[#566159] mt-0.5">
                      Pack: {item.variantLabel} • {formatINR(item.price)} each
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center border border-[#D4C8B8] rounded-sm">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variantSku, item.quantity - 1)
                          }
                          className="p-2 text-[#152B1F] hover:bg-[#F2EBE0]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-4 text-sm font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variantSku, item.quantity + 1)
                          }
                          className="p-2 text-[#152B1F] hover:bg-[#F2EBE0]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="text-base font-semibold text-[#152B1F]">
                          {formatINR(item.price * item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.variantSku)}
                          className="p-1.5 text-[#8A8F85] hover:text-[#8B2E28]"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4">
              <div className="bg-white border border-[#E6DCCF] rounded-sm p-6 space-y-5 sticky top-24">
                <h2 className="font-serif-editorial text-2xl font-semibold text-[#152B1F]">
                  Order Summary
                </h2>

                <form onSubmit={handleApplyCoupon} className="space-y-2">
                  <label className="text-xs font-medium text-[#566159] flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#8C6239]" />
                    Have a coupon code? (Try TRIKUTA10)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Enter code"
                      className="flex-1 px-3 py-2 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm uppercase focus:outline-none focus:border-[#152B1F]"
                    />
                    <button
                      type="submit"
                      disabled={applying}
                      className="px-4 py-2 border border-[#152B1F] text-[#152B1F] hover:bg-[#152B1F] hover:text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider rounded-sm transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {appliedCoupon && (
                    <div className="flex items-center justify-between text-xs text-[#294D38] pt-1">
                      <span>Applied: {appliedCoupon.code}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedCoupon(null);
                          localStorage.removeItem("trikuta_coupon_v1");
                        }}
                        className="underline"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </form>

                <div className="space-y-2.5 pt-4 border-t border-[#EFE8DC] text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#566159]">Subtotal</span>
                    <span className="font-medium">{formatINR(cartSubtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[#294D38]">
                      <span>Coupon Discount</span>
                      <span>-{formatINR(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#566159]">Shipping</span>
                    <span className="font-medium">
                      {shipping === 0 ? "Complimentary" : formatINR(shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-[#DFD5C7] text-base font-semibold text-[#152B1F]">
                    <span>Total Payable</span>
                    <span>{formatINR(total)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="w-full py-3.5 bg-[#152B1F] hover:bg-[#294D38] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.14em] rounded-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
