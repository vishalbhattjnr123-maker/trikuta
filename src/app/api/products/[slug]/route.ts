import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import Product from "@/models/Product";
import Review from "@/models/Review";
import { FALLBACK_PRODUCTS } from "@/lib/fallbackData";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  try {
    await connectDB();
    await ensureSeeded();

    const product = await Product.findOne({ slug, isActive: true })
      .populate("category", "name slug")
      .lean();

    if (!product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    const [reviews, relatedProducts] = await Promise.all([
      Review.find({ product: product._id, isApproved: true })
        .sort({ createdAt: -1 })
        .limit(30)
        .lean(),
      Product.find({
        _id: { $ne: product._id },
        category: product.category,
        isActive: true,
      })
        .populate("category", "name slug")
        .limit(4)
        .lean(),
    ]);

    return NextResponse.json({
      product,
      reviews,
      relatedProducts,
    });
  } catch {
    const product = FALLBACK_PRODUCTS.find((p) => p.slug === slug);
    if (!product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({
      product,
      reviews: [],
      relatedProducts: FALLBACK_PRODUCTS.filter((p) => p.slug !== slug).slice(
        0,
        4
      ),
    });
  }
}
