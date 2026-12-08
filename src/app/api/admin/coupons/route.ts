import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/apiHelpers";
import Coupon from "@/models/Coupon";

export async function GET() {
  try {
    await connectDB();
    await requireAdmin();
    const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ coupons });
  } catch (err) {
    return handleApiError(err, "Unable to load coupons.");
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    await requireAdmin();
    const body = await req.json();

    const coupon = await Coupon.create({
      code: String(body.code || "").trim().toUpperCase(),
      description: body.description || "",
      discountType: body.discountType === "fixed" ? "fixed" : "percentage",
      discountValue: Number(body.discountValue || 0),
      minOrderAmount: Number(body.minOrderAmount || 0),
      maxDiscountAmount: body.maxDiscountAmount
        ? Number(body.maxDiscountAmount)
        : undefined,
      usageLimit: body.usageLimit ? Number(body.usageLimit) : undefined,
      expiresAt: body.expiresAt ? new Date(body.expiresAt) : undefined,
      isActive: body.isActive !== false,
    });

    return NextResponse.json({ coupon }, { status: 201 });
  } catch (err) {
    return handleApiError(err, "Unable to create coupon.");
  }
}
