import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import Product from "@/models/Product";
import Category from "@/models/Category";
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from "@/lib/fallbackData";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  const categorySlug = searchParams.get("category")?.trim() || "";
  const minPrice = Number(searchParams.get("minPrice") || 0);
  const maxPrice = Number(searchParams.get("maxPrice") || 0);
  const sort = searchParams.get("sort") || "featured";
  const limit = Math.min(Number(searchParams.get("limit") || 50), 100);

  try {
    await connectDB();
    await ensureSeeded();

    const filter: Record<string, unknown> = { isActive: true };

    if (categorySlug && categorySlug !== "all") {
      const cat = await Category.findOne({ slug: categorySlug, isActive: true });
      if (cat) {
        filter.category = cat._id;
      } else {
        return NextResponse.json({ products: [], categories: [] });
      }
    }

    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { shortDescription: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
      ];
    }

    if (minPrice > 0 || maxPrice > 0) {
      const priceRange: Record<string, number> = {};
      if (minPrice > 0) priceRange.$gte = minPrice;
      if (maxPrice > 0) priceRange.$lte = maxPrice;
      filter.price = priceRange;
    }

    let sortSpec: Record<string, 1 | -1> = { isFeatured: -1, createdAt: -1 };
    if (sort === "price-asc") sortSpec = { price: 1 };
    else if (sort === "price-desc") sortSpec = { price: -1 };
    else if (sort === "rating") sortSpec = { ratingAvg: -1, ratingCount: -1 };
    else if (sort === "newest") sortSpec = { createdAt: -1 };
    else if (sort === "bestseller")
      sortSpec = { isBestSeller: -1, ratingAvg: -1 };

    const [products, categories] = await Promise.all([
      Product.find(filter)
        .populate("category", "name slug")
        .sort(sortSpec)
        .limit(limit)
        .lean(),
      Category.find({ isActive: true }).sort({ displayOrder: 1 }).lean(),
    ]);

    return NextResponse.json({ products, categories });
  } catch {
    let list = [...FALLBACK_PRODUCTS];
    if (categorySlug && categorySlug !== "all") {
      list = list.filter(
        (p) => typeof p.category === "object" && p.category.slug === categorySlug
      );
    }
    if (q) {
      const lower = q.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(lower) ||
          p.shortDescription.toLowerCase().includes(lower)
      );
    }
    if (minPrice > 0) list = list.filter((p) => p.price >= minPrice);
    if (maxPrice > 0) list = list.filter((p) => p.price <= maxPrice);
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sort === "rating") list.sort((a, b) => b.ratingAvg - a.ratingAvg);

    return NextResponse.json({
      products: list.slice(0, limit),
      categories: FALLBACK_CATEGORIES,
    });
  }
}
