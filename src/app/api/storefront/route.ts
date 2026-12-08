import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import SiteSettings from "@/models/SiteSettings";
import Category from "@/models/Category";
import Product from "@/models/Product";
import {
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
  FALLBACK_SETTINGS,
} from "@/lib/fallbackData";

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
  } catch {
    return NextResponse.json({
      settings: FALLBACK_SETTINGS,
      categories: FALLBACK_CATEGORIES,
      bestSellers: FALLBACK_PRODUCTS.filter((p) => p.isBestSeller),
      featuredProducts: FALLBACK_PRODUCTS.filter((p) => p.isFeatured),
    });
  }
}
