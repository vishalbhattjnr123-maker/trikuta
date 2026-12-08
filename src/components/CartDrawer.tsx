"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatINR } from "@/lib/format";

interface CartDrawerProps {
  freeShippingThreshold?: number;
}

export function CartDrawer({ freeShippingThreshold = 999 }: CartDrawerProps) {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
  } = useStore();

  if (!isCartOpen) return null;

  const remainingForFreeShipping = Math.max(
    0,
    freeShippingThreshold - cartSubtotal
  );
  const progressPct = Math.min(
    100,
    Math.round((cartSubtotal / freeShippingThreshold) * 100)
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />
      <aside
        className="relative w-full max-w-md bg-[#FAF7F2] h-full flex flex-col shadow-2xl border-l border-[#DFD5C7]"
        aria-label="Shopping Bag"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#DFD5C7] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#152B1F]" />
            <h2 className="font-serif-editorial text-2xl font-semibold text-[#152B1F]">
              Your Pantry Bag ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="p-1.5 text-[#566159] hover:text-[#152B1F]"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        <div className="px-6 py-3 bg-[#F2EBE0] border-b border-[#DFD5C7]">
          <p className="text-xs text-[#152B1F] mb-1.5">
            {remainingForFreeShipping === 0
              ? "Your order qualifies for complimentary shipping."
              : `Add ${formatINR(remainingForFreeShipping)} more for complimentary shipping.`}
          </p>
          <div className="w-full h-1.5 bg-[#DFD5C7] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#152B1F] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#EFE8DC]">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#8C6239]/60 mb-3 stroke-[1.3]" />
              <p className="font-serif-editorial text-2xl text-[#152B1F] mb-1">
                Your bag is currently empty
              </p>
              <p className="text-sm text-[#566159] max-w-xs mb-6">
                Explore small-batch grains, pulses, raw honey, and pantry staples.
              </p>
              <Link
                href="/shop"
                onClick={() => setIsCartOpen(false)}
                className="px-6 py-3 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm hover:bg-[#294D38] transition-colors"
              >
                Explore Products
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.variantSku} className="py-4 flex gap-4">
                <Link
                  href={`/products/${item.slug}`}
                  onClick={() => setIsCartOpen(false)}
                  className="relative w-20 h-24 bg-[#F2EBE0] rounded-sm overflow-hidden shrink-0 border border-[#E6DCCF]"
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        className="text-sm font-medium text-[#152B1F] hover:text-[#8C6239] line-clamp-2"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.variantSku)}
                        className="text-[#8A8F85] hover:text-[#8B2E28] p-1"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#566159] mt-0.5">
                      Pack: {item.variantLabel}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-[#DFD5C7] bg-white rounded-sm">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.variantSku, item.quantity - 1)
                        }
                        className="p-1.5 text-[#152B1F] hover:bg-[#F2EBE0]"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-semibold text-[#152B1F]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.variantSku, item.quantity + 1)
                        }
                        className="p-1.5 text-[#152B1F] hover:bg-[#F2EBE0]"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-[#152B1F]">
                      {formatINR(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="px-6 py-5 border-t border-[#DFD5C7] bg-[#F6F1E9] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#566159]">Subtotal</span>
              <span className="text-lg font-semibold text-[#152B1F]">
                {formatINR(cartSubtotal)}
              </span>
            </div>
            <p className="text-xs text-[#566159]">
              Coupon codes and shipping are finalised at checkout.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <Link
                href="/cart"
                onClick={() => setIsCartOpen(false)}
                className="py-3 px-4 text-center text-xs font-semibold uppercase tracking-[0.1em] border border-[#152B1F] text-[#152B1F] rounded-sm hover:bg-[#EFE8DC] transition-colors"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={() => setIsCartOpen(false)}
                className="py-3 px-4 inline-flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] bg-[#152B1F] text-[#FAF7F2] rounded-sm hover:bg-[#294D38] transition-colors"
              >
                Checkout <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
