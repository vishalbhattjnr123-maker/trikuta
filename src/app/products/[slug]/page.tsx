import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import Product from "@/models/Product";
import Review from "@/models/Review";
import { StoreShell } from "@/components/StoreShell";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { FALLBACK_PRODUCTS } from "@/lib/fallbackData";

export const dynamic = "force-dynamic";

async function loadProductBundle(slug: string) {
  try {
    await connectDB();
    await ensureSeeded();

    const productDoc = await Product.findOne({ slug, isActive: true })
      .populate("category", "name slug")
      .lean();

    if (!productDoc) return null;

    const [reviewDocs, relatedDocs] = await Promise.all([
      Review.find({ product: productDoc._id, isApproved: true })
        .sort({ createdAt: -1 })
        .limit(30)
        .lean(),
      Product.find({
        _id: { $ne: productDoc._id },
        category: productDoc.category,
        isActive: true,
      })
        .populate("category", "name slug")
        .limit(4)
        .lean(),
    ]);

    return {
      product: JSON.parse(JSON.stringify(productDoc)),
      reviews: JSON.parse(JSON.stringify(reviewDocs)),
      relatedProducts: JSON.parse(JSON.stringify(relatedDocs)),
    };
  } catch {
    const fallback = FALLBACK_PRODUCTS.find((p) => p.slug === slug);
    if (!fallback) return null;
    const relatedProducts = FALLBACK_PRODUCTS.filter(
      (p) => p.slug !== slug
    ).slice(0, 4);
    return {
      product: fallback,
      reviews: [],
      relatedProducts,
    };
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const bundle = await loadProductBundle(slug);
  if (!bundle) {
    return { title: "Product Not Found" };
  }
  return {
    title: bundle.product.name,
    description: bundle.product.shortDescription,
    openGraph: {
      title: `${bundle.product.name} | Trikuta Naturals`,
      description: bundle.product.shortDescription,
      images: bundle.product.images?.[0]
        ? [{ url: bundle.product.images[0] }]
        : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = await loadProductBundle(slug);

  if (!bundle) {
    notFound();
  }

  const { product, reviews, relatedProducts } = bundle;
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    image: (product.images || []).map((img: string) =>
      img.startsWith("http") ? img : `${siteUrl}${img}`
    ),
    brand: {
      "@type": "Brand",
      name: "Trikuta Naturals",
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.variants?.[0]?.price ?? product.price,
      availability:
        (product.variants?.[0]?.stock ?? 0) > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: `${siteUrl}/products/${product.slug}`,
    },
    ...(product.ratingCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.ratingAvg,
            reviewCount: product.ratingCount,
          },
        }
      : {}),
  };

  return (
    <StoreShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <ProductDetailClient
        product={product}
        initialReviews={reviews}
        relatedProducts={relatedProducts}
      />
    </StoreShell>
  );
}
