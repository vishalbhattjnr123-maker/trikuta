import React from "react";
import type { Metadata } from "next";
import { StoreShell } from "@/components/StoreShell";
import { CheckoutClient } from "@/components/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Secure checkout with Razorpay UPI, Cards, NetBanking, and COD.",
};

export default function CheckoutPage() {
  return (
    <StoreShell>
      <CheckoutClient />
    </StoreShell>
  );
}
