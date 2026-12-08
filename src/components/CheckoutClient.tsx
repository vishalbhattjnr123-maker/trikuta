"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Script from "next/script";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  CreditCard,
  Smartphone,
  Banknote,
  Lock,
  AlertCircle,
  Tag,
  CheckCircle2,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatINR } from "@/lib/format";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: Record<string, unknown>) => void) => void;
    };
  }
}

interface CheckoutConfig {
  razorpayConfigured: boolean;
  razorpayMode: "test" | "live";
  keyId: string | null;
  codEnabled: boolean;
  freeShippingThreshold: number;
  standardShippingCharge: number;
}

export function CheckoutClient() {
  const router = useRouter();
  const { cart, cartSubtotal, user, clearCart, notify } = useStore();

  const [config, setConfig] = useState<CheckoutConfig | null>(null);
  const [razorpayScriptLoaded, setRazorpayScriptLoaded] = useState(false);

  // Customer & Address fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [shipFullName, setShipFullName] = useState("");
  const [shipPhone, setShipPhone] = useState("");
  const [shipLine1, setShipLine1] = useState("");
  const [shipLine2, setShipLine2] = useState("");
  const [shipCity, setShipCity] = useState("");
  const [shipState, setShipState] = useState("");
  const [shipPincode, setShipPincode] = useState("");

  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [billFullName, setBillFullName] = useState("");
  const [billPhone, setBillPhone] = useState("");
  const [billLine1, setBillLine1] = useState("");
  const [billLine2, setBillLine2] = useState("");
  const [billCity, setBillCity] = useState("");
  const [billState, setBillState] = useState("");
  const [billPincode, setBillPincode] = useState("");

  const [notes, setNotes] = useState("");

  // Coupon
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">(
    "razorpay"
  );
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    fetch("/api/checkout/config")
      .then((r) => r.json())
      .then((d) => {
        setConfig(d);
        if (!d.razorpayConfigured && d.codEnabled) {
          setPaymentMethod("cod");
        }
        const savedCoupon = localStorage.getItem("trikuta_coupon_v1");
        if (savedCoupon) setCouponInput(savedCoupon);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setName((prev) => prev || user.name);
      setEmail((prev) => prev || user.email);
      setPhone((prev) => prev || user.phone || "");
      const defAddr =
        user.addresses?.find((a) => a.isDefault) || user.addresses?.[0];
      if (defAddr && !shipLine1) {
        setShipFullName(defAddr.fullName);
        setShipPhone(defAddr.phone);
        setShipLine1(defAddr.line1);
        setShipLine2(defAddr.line2 || "");
        setShipCity(defAddr.city);
        setShipState(defAddr.state);
        setShipPincode(defAddr.pincode);
      }
    });
    return () => {
      active = false;
    };
  }, [user, shipLine1]);

  const applyCoupon = async (codeToApply?: string) => {
    const code = (codeToApply ?? couponInput).trim();
    if (!code) return;
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal: cartSubtotal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid coupon.");
      setAppliedCoupon({
        code: data.code,
        discountAmount: data.discountAmount,
      });
      localStorage.setItem("trikuta_coupon_v1", data.code);
      notify(`Coupon ${data.code} applied.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Invalid coupon.", "error");
    }
  };

  const discount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const freeThreshold = config?.freeShippingThreshold ?? 999;
  const stdCharge = config?.standardShippingCharge ?? 79;
  const afterDiscount = Math.max(0, cartSubtotal - discount);
  const shippingCharge =
    afterDiscount === 0 || afterDiscount >= freeThreshold ? 0 : stdCharge;
  const finalTotal = afterDiscount + shippingCharge;

  const buildPayload = () => ({
    customerInfo: {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
    },
    shippingAddress: {
      fullName: shipFullName.trim() || name.trim(),
      phone: shipPhone.trim() || phone.trim(),
      line1: shipLine1.trim(),
      line2: shipLine2.trim(),
      city: shipCity.trim(),
      state: shipState.trim(),
      pincode: shipPincode.trim(),
      country: "India",
    },
    sameAsShipping,
    billingAddress: sameAsShipping
      ? undefined
      : {
          fullName: billFullName.trim(),
          phone: billPhone.trim(),
          line1: billLine1.trim(),
          line2: billLine2.trim(),
          city: billCity.trim(),
          state: billState.trim(),
          pincode: billPincode.trim(),
          country: "India",
        },
    items: cart.map((item) => ({
      productId: item.productId,
      variantSku: item.variantSku,
      quantity: item.quantity,
    })),
    couponCode: appliedCoupon?.code,
    notes: notes.trim(),
  });

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (cart.length === 0) {
      setErrorMsg("Your cart is empty.");
      return;
    }

    const payload = buildPayload();

    if (paymentMethod === "cod") {
      setProcessing(true);
      try {
        const res = await fetch("/api/checkout/cod", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Unable to place COD order.");
        clearCart();
        localStorage.removeItem("trikuta_coupon_v1");
        router.push(`/orders/${data.orderNumber}`);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Checkout failed.");
        setProcessing(false);
      }
      return;
    }

    // Razorpay flow
    if (!config?.razorpayConfigured) {
      setErrorMsg(
        "Razorpay API credentials are not configured yet. Please set RAZORPAY_TEST_KEY_ID and RAZORPAY_TEST_KEY_SECRET in .env.local or select Cash on Delivery if enabled."
      );
      return;
    }

    if (!razorpayScriptLoaded || !window.Razorpay) {
      setErrorMsg(
        "Razorpay payment gateway script is still loading. Please try again in a moment."
      );
      return;
    }

    setProcessing(true);
    try {
      const orderRes = await fetch("/api/checkout/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderData.error || "Unable to create payment order.");
      }

      const options: Record<string, unknown> = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Trikuta Naturals",
        description: "Nature's Goodness in Every Grain",
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: payload.customerInfo.name,
          email: payload.customerInfo.email,
          contact: payload.customerInfo.phone,
        },
        theme: {
          color: "#152B1F",
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/checkout/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.verified) {
              throw new Error(
                verifyData.error || "Payment verification failed."
              );
            }
            clearCart();
            localStorage.removeItem("trikuta_coupon_v1");
            router.push(`/orders/${verifyData.orderNumber}`);
          } catch (err) {
            setErrorMsg(
              err instanceof Error
                ? err.message
                : "Unable to verify payment signature."
            );
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", async (resp: Record<string, unknown>) => {
        const errObj = (resp.error || {}) as Record<string, unknown>;
        await fetch("/api/checkout/razorpay/failure", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            razorpay_order_id: orderData.razorpayOrderId,
            razorpay_payment_id: (errObj.metadata as Record<string, unknown>)
              ?.payment_id,
            error_description: errObj.description,
            error_reason: errObj.reason,
          }),
        }).catch(() => {});
        setErrorMsg(
          String(
            errObj.description ||
              "Payment failed at Razorpay. Please try another method."
          )
        );
        setProcessing(false);
      });

      rzp.open();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not initiate payment."
      );
      setProcessing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="font-serif-editorial text-3xl font-semibold text-[#152B1F] mb-3">
          Your bag is empty
        </h1>
        <p className="text-sm text-[#566159] mb-6">
          Please add items to your cart before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="inline-block px-7 py-3 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setRazorpayScriptLoaded(true)}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="border-b border-[#DFD5C7] pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#8C6239] font-semibold mb-1">
              Secure Checkout
            </p>
            <h1 className="font-serif-editorial text-4xl font-semibold text-[#152B1F]">
              Complete Your Order
            </h1>
          </div>
          {config && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#F2EBE0] border border-[#DFD5C7] rounded-sm text-xs text-[#152B1F]">
              <Lock className="w-3.5 h-3.5 text-[#8C6239]" />
              <span>
                Razorpay{" "}
                {config.razorpayMode === "live" ? "Live Mode" : "Test Mode"}
              </span>
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 bg-[#FDF2F2] border border-[#E5B8B8] rounded-sm flex items-start gap-3 text-sm text-[#7A2724]">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p>{errorMsg}</p>
          </div>
        )}

        <form
          onSubmit={handleCheckoutSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10"
        >
          {/* Left Form Sections */}
          <div className="lg:col-span-7 space-y-6">
            {/* Customer Contact */}
            <section className="bg-white border border-[#E6DCCF] rounded-sm p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-editorial text-2xl font-semibold text-[#152B1F]">
                  1. Contact Information
                </h2>
                {!user && (
                  <Link
                    href="/login?next=/checkout"
                    className="text-xs font-medium text-[#8C6239] underline"
                  >
                    Already have an account? Sign in
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#152B1F] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#152B1F] mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#152B1F] mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
                  />
                </div>
              </div>
            </section>

            {/* Shipping Address */}
            <section className="bg-white border border-[#E6DCCF] rounded-sm p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif-editorial text-2xl font-semibold text-[#152B1F]">
                  2. Shipping Address
                </h2>
                {user?.addresses && user.addresses.length > 0 && (
                  <select
                    onChange={(e) => {
                      const chosen = user.addresses?.find(
                        (a) => a._id === e.target.value
                      );
                      if (chosen) {
                        setShipFullName(chosen.fullName);
                        setShipPhone(chosen.phone);
                        setShipLine1(chosen.line1);
                        setShipLine2(chosen.line2 || "");
                        setShipCity(chosen.city);
                        setShipState(chosen.state);
                        setShipPincode(chosen.pincode);
                      }
                    }}
                    className="text-xs px-2.5 py-1.5 border border-[#D4C8B8] rounded-sm bg-[#FAF7F2]"
                    defaultValue=""
                  >
                    <option value="" disabled>
                      Fill from saved address
                    </option>
                    {user.addresses.map((a) => (
                      <option key={a._id} value={a._id}>
                        {a.label} — {a.city}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#152B1F] mb-1">
                    Recipient Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={shipFullName}
                    onChange={(e) => setShipFullName(e.target.value)}
                    placeholder="Recipient full name"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#152B1F] mb-1">
                    Delivery Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={shipPhone}
                    onChange={(e) => setShipPhone(e.target.value)}
                    placeholder="Phone for delivery updates"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#152B1F] mb-1">
                    Address Line 1 *
                  </label>
                  <input
                    type="text"
                    required
                    value={shipLine1}
                    onChange={(e) => setShipLine1(e.target.value)}
                    placeholder="House / Flat no., Street, Locality"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#152B1F] mb-1">
                    Landmark / Apartment (Optional)
                  </label>
                  <input
                    type="text"
                    value={shipLine2}
                    onChange={(e) => setShipLine2(e.target.value)}
                    placeholder="Nearby landmark"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#152B1F] mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={shipCity}
                    onChange={(e) => setShipCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#152B1F] mb-1">
                    State *
                  </label>
                  <input
                    type="text"
                    required
                    value={shipState}
                    onChange={(e) => setShipState(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#152B1F] mb-1">
                    PIN Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={shipPincode}
                    onChange={(e) => setShipPincode(e.target.value)}
                    placeholder="e.g., 180001"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#152B1F] mb-1">
                    Order Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Delivery instructions"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
                  />
                </div>
              </div>

              {/* Billing Address Toggle */}
              <div className="pt-3 border-t border-[#EFE8DC]">
                <label className="inline-flex items-center gap-2.5 text-sm text-[#152B1F] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sameAsShipping}
                    onChange={(e) => setSameAsShipping(e.target.checked)}
                    className="accent-[#152B1F] w-4 h-4"
                  />
                  Billing address is the same as shipping address
                </label>

                {!sameAsShipping && (
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#EFE8DC]">
                    <div>
                      <input
                        type="text"
                        required
                        value={billFullName}
                        onChange={(e) => setBillFullName(e.target.value)}
                        placeholder="Billing Name *"
                        className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                      />
                    </div>
                    <div>
                      <input
                        type="tel"
                        required
                        value={billPhone}
                        onChange={(e) => setBillPhone(e.target.value)}
                        placeholder="Billing Phone *"
                        className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        required
                        value={billLine1}
                        onChange={(e) => setBillLine1(e.target.value)}
                        placeholder="Billing Street Address *"
                        className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        value={billLine2}
                        onChange={(e) => setBillLine2(e.target.value)}
                        placeholder="Address Line 2 (Optional)"
                        className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                      />
                    </div>
                    <input
                      type="text"
                      required
                      value={billCity}
                      onChange={(e) => setBillCity(e.target.value)}
                      placeholder="City *"
                      className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={billState}
                      onChange={(e) => setBillState(e.target.value)}
                      placeholder="State *"
                      className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={billPincode}
                      onChange={(e) => setBillPincode(e.target.value)}
                      placeholder="PIN Code *"
                      className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                    />
                  </div>
                )}
              </div>
            </section>

            {/* Payment Method */}
            <section className="bg-white border border-[#E6DCCF] rounded-sm p-6 space-y-4">
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#152B1F]">
                3. Payment Method
              </h2>

              <div className="space-y-3">
                {/* Razorpay Option */}
                <label
                  className={`block p-4 rounded-sm border cursor-pointer transition-all ${
                    paymentMethod === "razorpay"
                      ? "border-[#152B1F] bg-[#F6F1E9]"
                      : "border-[#DFD5C7] hover:border-[#8C6239]"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="razorpay"
                      checked={paymentMethod === "razorpay"}
                      onChange={() => setPaymentMethod("razorpay")}
                      className="mt-1 accent-[#152B1F]"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#152B1F]">
                          Pay Online via Razorpay
                        </span>
                        <div className="flex items-center gap-1.5 text-xs text-[#566159]">
                          <Smartphone className="w-3.5 h-3.5" />
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>UPI / Cards / NetBanking</span>
                        </div>
                      </div>
                      <p className="text-xs text-[#566159] mt-1 leading-relaxed">
                        Supports UPI (Google Pay, PhonePe, Paytm, BHIM), Debit
                        &amp; Credit Cards, Net Banking, and Wallets with
                        server-verified order confirmation.
                      </p>

                      {config && !config.razorpayConfigured && (
                        <div className="mt-2.5 p-2.5 bg-[#FFF8EB] border border-[#E7C98F] rounded-xs text-xs text-[#7A5316]">
                          Razorpay keys are not configured in <code>.env.local</code>{" "}
                          yet (<code>RAZORPAY_TEST_KEY_ID</code> &amp;{" "}
                          <code>RAZORPAY_TEST_KEY_SECRET</code>). Configure them
                          to enable real Razorpay transactions.
                        </div>
                      )}
                    </div>
                  </div>
                </label>

                {/* COD Option */}
                {config?.codEnabled && (
                  <label
                    className={`block p-4 rounded-sm border cursor-pointer transition-all ${
                      paymentMethod === "cod"
                        ? "border-[#152B1F] bg-[#F6F1E9]"
                        : "border-[#DFD5C7] hover:border-[#8C6239]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="cod"
                        checked={paymentMethod === "cod"}
                        onChange={() => setPaymentMethod("cod")}
                        className="mt-1 accent-[#152B1F]"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-[#152B1F]">
                            Cash on Delivery (COD)
                          </span>
                          <Banknote className="w-4 h-4 text-[#8C6239]" />
                        </div>
                        <p className="text-xs text-[#566159] mt-1">
                          Pay in cash or UPI at your doorstep when your order
                          arrives.
                        </p>
                      </div>
                    </div>
                  </label>
                )}
              </div>
            </section>
          </div>

          {/* Right Summary */}
          <div className="lg:col-span-5">
            <div className="bg-white border border-[#E6DCCF] rounded-sm p-6 space-y-5 sticky top-24">
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#152B1F]">
                Order Summary
              </h2>

              <div className="divide-y divide-[#EFE8DC] max-h-72 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={item.variantSku}
                    className="py-3 flex items-center gap-3"
                  >
                    <div className="relative w-14 h-16 bg-[#F2EBE0] rounded-sm overflow-hidden shrink-0 border border-[#E6DCCF]">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#152B1F] truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#566159]">
                        {item.variantLabel} × {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-[#152B1F]">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Coupon */}
              <div className="pt-3 border-t border-[#EFE8DC] space-y-2">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#8C6239] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon code"
                      className="w-full pl-9 pr-3 py-2 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-xs uppercase focus:outline-none focus:border-[#152B1F]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => applyCoupon()}
                    className="px-4 py-2 border border-[#152B1F] text-[#152B1F] hover:bg-[#152B1F] hover:text-[#FAF7F2] text-xs font-semibold uppercase rounded-sm transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {appliedCoupon && (
                  <div className="flex items-center justify-between text-xs text-[#294D38]">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {appliedCoupon.code} applied (-
                      {formatINR(appliedCoupon.discountAmount)})
                    </span>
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
              </div>

              {/* Totals */}
              <div className="space-y-2 pt-3 border-t border-[#EFE8DC] text-sm">
                <div className="flex justify-between">
                  <span className="text-[#566159]">Subtotal</span>
                  <span>{formatINR(cartSubtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#294D38]">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span>-{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#566159]">Shipping</span>
                  <span>
                    {shippingCharge === 0
                      ? "Complimentary"
                      : formatINR(shippingCharge)}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#DFD5C7] text-lg font-semibold text-[#152B1F]">
                  <span>Total Payable</span>
                  <span>{formatINR(finalTotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={processing}
                className="w-full py-4 bg-[#152B1F] hover:bg-[#294D38] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.14em] rounded-sm transition-colors disabled:opacity-60"
              >
                {processing
                  ? "Processing..."
                  : paymentMethod === "razorpay"
                    ? `Pay ${formatINR(finalTotal)} via Razorpay`
                    : `Place COD Order (${formatINR(finalTotal)})`}
              </button>

              <p className="text-[11px] text-[#566159] flex items-center justify-center gap-1.5 text-center">
                <ShieldCheck className="w-4 h-4 text-[#8C6239]" />
                Encrypted checkout. Orders are confirmed only after payment
                verification.
              </p>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
