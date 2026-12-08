import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import SiteSettings from "@/models/SiteSettings";
import Category from "@/models/Category";
import Product from "@/models/Product";

export async function GET() {
  try {
    await connectDB();
    await ensureSeeded();

    const [settings, categories, bestSellers, featuredProducts] =
      await Promise.all([
        SiteSettings.findOne({ key: "main" }).lean(),
        Category.find({ isActive: true }).sort({ displayOrder: 1 }).lean(),
        Product.find({ isActive: true, isBestSeller: true })
          .populate("category", "name slug")
          .limit(8)
          .lean(),
        Product.find({ isActive: true, isFeatured: true })
          .populate("category", "name slug")
          .limit(8)
          .lean(),
      ]);

    return NextResponse.json({
      settings,
      categories,
      bestSellers,
      featuredProducts,
    });
  } catch (err) {
    console.error("Storefront GET error:", err);
    return NextResponse.json(
      { error: "Unable to load storefront data." },
      { status: 500 }
    );
  }
}
