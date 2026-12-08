import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import Product from "@/models/Product";
import Review from "@/models/Review";
import Order from "@/models/Order";

const reviewSchema = z.object({
  authorName: z.string().trim().min(2, "Your name is required."),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().default(""),
  comment: z.string().trim().min(5, "Please write a brief review.").max(1000),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    await connectDB();
    const { slug } = await context.params;
    const product = await Product.findOne({ slug, isActive: true });
    if (!product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review." },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();
    let isVerifiedPurchase = false;
    if (user) {
      const priorOrder = await Order.findOne({
        $or: [{ user: user._id }, { "customerInfo.email": user.email }],
        "items.productId": product._id,
        orderStatus: { $ne: "cancelled" },
      });
      isVerifiedPurchase = Boolean(priorOrder);
    }

    const review = await Review.create({
      product: product._id,
      user: user?._id,
      authorName: parsed.data.authorName,
      rating: parsed.data.rating,
      title: parsed.data.title,
      comment: parsed.data.comment,
      isVerifiedPurchase,
      isApproved: true,
    });

    const stats = await Review.aggregate([
      { $match: { product: product._id, isApproved: true } },
      {
        $group: {
          _id: "$product",
          avg: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      product.ratingAvg = Math.round(stats[0].avg * 10) / 10;
      product.ratingCount = stats[0].count;
      await product.save();
    }

    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    console.error("Create review error:", err);
    return NextResponse.json(
      { error: "Unable to submit review." },
      { status: 500 }
    );
  }
}
