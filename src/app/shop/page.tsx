import React, { Suspense } from "react";
import type { Metadata } from "next";
import { connectDB } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import Category from "@/models/Category";
import Product from "@/models/Product";
import { StoreShell } from "@/components/StoreShell";
import { ShopCatalogClient } from "@/components/ShopCatalogClient";
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from "@/lib/fallbackData";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop All Natural Staples",
  description:
    "Browse Trikuta Naturals heirloom grains, mountain pulses, cold-pressed oils, raw forest honey, and whole spices.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; sort?: string }>;
}) {
  const sp = await searchParams;
  const initialCategory = sp.category || "all";
  const initialQuery = sp.q || "";
  const initialSort = sp.sort || "featured";

  let categories = FALLBACK_CATEGORIES;
  let products = FALLBACK_PRODUCTS;

  try {
    await connectDB();
    await ensureSeeded();

    const filter: Record<string, unknown> = { isActive: true };
    if (initialCategory !== "all") {
      const cat = await Category.findOne({ slug: initialCategory });
      if (cat) filter.category = cat._id;
    }
    if (initialQuery) {
      filter.$or = [
        { name: { $regex: initialQuery, $options: "i" } },
        { shortDescription: { $regex: initialQuery, $options: "i" } },
      ];
    }

    const [categoryDocs, productDocs] = await Promise.all([
      Category.find({ isActive: true }).sort({ displayOrder: 1 }).lean(),
      Product.find(filter)
        .populate("category", "name slug")
        .sort({ isFeatured: -1, createdAt: -1 })
        .lean(),
    ]);

    if (categoryDocs.length > 0)
      categories = JSON.parse(JSON.stringify(categoryDocs));
    products = JSON.parse(JSON.stringify(productDocs));
  } catch {
    // Fallback filter when MongoDB is unavailable
    products = FALLBACK_PRODUCTS.filter((p) => {
      const catSlug =
        typeof p.category === "object" ? p.category.slug : "";
      const matchCat =
        initialCategory === "all" || catSlug === initialCategory;
      const matchQ =
        !initialQuery ||
        p.name.toLowerCase().includes(initialQuery.toLowerCase()) ||
        p.shortDescription.toLowerCase().includes(initialQuery.toLowerCase());
      return matchCat && matchQ;
    });
  }

  return (
    <StoreShell>
      <Suspense fallback={<div className="p-12 text-center">Loading catalog...</div>}>
        <ShopCatalogClient
          key={`${initialCategory}-${initialQuery}-${initialSort}`}
          initialProducts={products}
          categories={categories}
          initialCategory={initialCategory}
          initialQuery={initialQuery}
          initialSort={initialSort}
        />
      </Suspense>
    </StoreShell>
  );
}
