import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import Product from "@/models/Product";
import Review from "@/models/Review";
import { StoreShell } from "@/components/StoreShell";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await connectDB();
  const { slug } = await params;
  const product = await Product.findOne({ slug, isActive: true }).lean();
  if (!product) {
    return { title: "Product Not Found" };
  }
  return {
    title: product.name,
    description: product.shortDescription,
    openGraph: {
      title: `${product.name} | Trikuta Naturals`,
      description: product.shortDescription,
      images: product.images?.[0] ? [{ url: product.images[0] }] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connectDB();
  await ensureSeeded();
  const { slug } = await params;

  const productDoc = await Product.findOne({ slug, isActive: true })
    .populate("category", "name slug")
    .lean();

  if (!productDoc) {
    notFound();
  }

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

  const product = JSON.parse(JSON.stringify(productDoc));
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
        initialReviews={JSON.parse(JSON.stringify(reviewDocs))}
        relatedProducts={JSON.parse(JSON.stringify(relatedDocs))}
      />
    </StoreShell>
  );
}
