import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Coupon from "@/models/Coupon";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { code, subtotal } = await req.json();
    if (!code || typeof code !== "string") {
      return NextResponse.json(
        { error: "Please enter a coupon code." },
        { status: 400 }
      );
    }

    const normalized = code.trim().toUpperCase();
    const coupon = await Coupon.findOne({ code: normalized, isActive: true });
    if (!coupon) {
      return NextResponse.json(
        { error: "Invalid or inactive coupon code." },
        { status: 404 }
      );
    }

    if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) {
      return NextResponse.json(
        { error: "This coupon has expired." },
        { status: 400 }
      );
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return NextResponse.json(
        { error: "This coupon has reached its usage limit." },
        { status: 400 }
      );
    }

    const amount = Number(subtotal || 0);
    if (amount < coupon.minOrderAmount) {
      return NextResponse.json(
        {
          error: `Add ₹${Math.ceil(
            coupon.minOrderAmount - amount
          )} more to apply ${coupon.code}.`,
        },
        { status: 400 }
      );
    }

    let discountAmount = 0;
    if (coupon.discountType === "percentage") {
      discountAmount = Math.round((amount * coupon.discountValue) / 100);
      if (
        coupon.maxDiscountAmount &&
        discountAmount > coupon.maxDiscountAmount
      ) {
        discountAmount = coupon.maxDiscountAmount;
      }
    } else {
      discountAmount = Math.min(amount, Math.round(coupon.discountValue));
    }

    return NextResponse.json({
      code: coupon.code,
      description: coupon.description,
      discountAmount,
    });
  } catch (err) {
    console.error("Coupon validate error:", err);
    return NextResponse.json(
      { error: "Unable to validate coupon." },
      { status: 500 }
    );
  }
}
