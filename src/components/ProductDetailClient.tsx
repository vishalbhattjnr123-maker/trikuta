"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  CheckCircle2,
  ShieldCheck,
  Package,
  ChevronRight,
} from "lucide-react";
import { ProductDTO, ProductVariantDTO } from "@/types/store";
import { formatINR, getDiscountPercent } from "@/lib/format";
import { useStore } from "./StoreProvider";
import { ProductCard } from "./ProductCard";

interface ReviewDTO {
  _id: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

interface ProductDetailClientProps {
  product: ProductDTO;
  initialReviews: ReviewDTO[];
  relatedProducts: ProductDTO[];
}

export function ProductDetailClient({
  product,
  initialReviews,
  relatedProducts,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isWishlisted, user, notify } = useStore();

  const [selectedImage, setSelectedImage] = useState(
    product.images[0] || "/images/cat-grains.webp"
  );
  const [selectedVariant, setSelectedVariant] = useState<ProductVariantDTO>(
    product.variants[0]
  );
  const [quantity, setQuantity] = useState(1);

  const [reviews, setReviews] = useState<ReviewDTO[]>(initialReviews);
  const [ratingAvg, setRatingAvg] = useState(product.ratingAvg);
  const [ratingCount, setRatingCount] = useState(product.ratingCount);

  const [revName, setRevName] = useState(user?.name || "");
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const category =
    typeof product.category === "object" && product.category
      ? product.category
      : null;

  const price = selectedVariant?.price ?? product.price;
  const compareAt = selectedVariant?.compareAtPrice ?? product.compareAtPrice;
  const discountPct = getDiscountPercent(price, compareAt);
  const wishlisted = isWishlisted(product._id);
  const outOfStock = !selectedVariant || selectedVariant.stock <= 0;
  const isPackagedShot =
    selectedImage.includes("/tn-") ||
    /\/images\/[2-6]\.jpeg$/i.test(selectedImage);
  const isWhiteBgPack =
    selectedImage.includes("tn-rajma") || selectedImage.includes("tn-anardana");

  const handleBuyNow = () => {
    if (outOfStock) return;
    addToCart(product, selectedVariant, quantity, false);
    router.push("/checkout");
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${product.slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: revName.trim() || user?.name || "Verified Guest",
          rating: revRating,
          title: revTitle.trim(),
          comment: revComment.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to post review.");
      const nextReviews = [data.review, ...reviews];
      setReviews(nextReviews);
      const nextCount = nextReviews.length;
      const nextAvg =
        Math.round(
          (nextReviews.reduce((s, r) => s + r.rating, 0) / nextCount) * 10
        ) / 10;
      setRatingCount(nextCount);
      setRatingAvg(nextAvg);
      setRevTitle("");
      setRevComment("");
      notify("Thank you! Your review has been published.");
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Could not submit review.",
        "error"
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav
        className="flex items-center gap-1.5 text-xs text-[#566159] mb-8"
        aria-label="Breadcrumb"
      >
        <Link href="/" className="hover:text-[#152B1F]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/shop" className="hover:text-[#152B1F]">
          Shop
        </Link>
        {category && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link
              href={`/shop?category=${category.slug}`}
              className="hover:text-[#152B1F]"
            >
              {category.name}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#152B1F] font-medium truncate">
          {product.name}
        </span>
      </nav>

      {/* Main PDP Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left: Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div
            className={`group relative aspect-square border border-[#E6DCCF] rounded-sm overflow-hidden ${
              isWhiteBgPack
                ? "bg-gradient-to-b from-[#F8F4EC] to-[#EFE8DA]"
                : isPackagedShot
                  ? "bg-[#FBF9F5]"
                  : "bg-[#F2EBE0]"
            }`}
          >
            <Image
              src={selectedImage}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className={`transition-transform duration-700 group-hover:scale-105 ${
                isWhiteBgPack
                  ? "object-contain p-6 mix-blend-multiply"
                  : isPackagedShot
                    ? "object-contain p-4"
                    : "object-cover"
              }`}
            />
            {discountPct > 0 && (
              <span className="absolute top-4 left-4 px-3 py-1 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider rounded-xs">
                Save {discountPct}%
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`relative aspect-square rounded-sm overflow-hidden border transition-all ${
                    selectedImage === img
                      ? "border-[#152B1F] ring-1 ring-[#152B1F]"
                      : "border-[#E6DCCF] opacity-75 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${product.name} view ${i + 1}`}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info & Purchase Controls */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            {category && (
              <Link
                href={`/shop?category=${category.slug}`}
                className="text-xs uppercase tracking-[0.16em] text-[#8C6239] font-semibold"
              >
                {category.name}
              </Link>
            )}
            <h1 className="mt-2 font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#152B1F] leading-tight">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-4">
              {ratingCount > 0 && (
                <a
                  href="#reviews"
                  className="inline-flex items-center gap-1.5 text-sm text-[#1C231F]"
                >
                  <Star className="w-4 h-4 fill-[#B58852] text-[#B58852]" />
                  <span className="font-semibold">{ratingAvg.toFixed(1)}</span>
                  <span className="text-[#566159]">
                    ({ratingCount} {ratingCount === 1 ? "review" : "reviews"})
                  </span>
                </a>
              )}
              <span className="text-xs text-[#566159]">
                SKU: {selectedVariant?.sku}
              </span>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 pb-4 border-b border-[#DFD5C7]">
            <span className="text-2xl sm:text-3xl font-semibold text-[#152B1F]">
              {formatINR(price)}
            </span>
            {compareAt && compareAt > price && (
              <span className="text-base text-[#8A8F85] line-through">
                {formatINR(compareAt)}
              </span>
            )}
            <span className="text-xs text-[#566159]">(Inclusive of taxes)</span>
          </div>

          <p className="text-sm sm:text-base text-[#4D5850] leading-relaxed">
            {product.description}
          </p>

          {/* Variant Selector */}
          {product.variants.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.12em] font-semibold text-[#152B1F]">
                  Select Pack Size
                </span>
                <span className="text-xs text-[#566159]">
                  {outOfStock
                    ? "Currently out of stock"
                    : `${selectedVariant.stock} packs ready to dispatch`}
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v) => {
                  const active = selectedVariant?.sku === v.sku;
                  return (
                    <button
                      key={v.sku}
                      type="button"
                      onClick={() => {
                        setSelectedVariant(v);
                        setQuantity(1);
                      }}
                      className={`px-4 py-2.5 rounded-sm border text-sm font-medium transition-all ${
                        active
                          ? "bg-[#152B1F] text-[#FAF7F2] border-[#152B1F]"
                          : "bg-white text-[#1C231F] border-[#D4C8B8] hover:border-[#152B1F]"
                      } ${v.stock <= 0 ? "opacity-50" : ""}`}
                    >
                      {v.label} — {formatINR(v.price)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + CTAs */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center border border-[#D4C8B8] bg-white rounded-sm h-12">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 h-full text-[#152B1F] hover:bg-[#F2EBE0]"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-semibold text-[#152B1F]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(selectedVariant?.stock || 20, q + 1)
                    )
                  }
                  className="px-3.5 h-full text-[#152B1F] hover:bg-[#F2EBE0]"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product, selectedVariant, quantity, true)}
                className="flex-1 h-12 px-6 inline-flex items-center justify-center gap-2 border border-[#152B1F] text-[#152B1F] hover:bg-[#152B1F] hover:text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm transition-colors disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4" />
                {outOfStock ? "Out of Stock" : "Add to Cart"}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product._id)}
                aria-label="Toggle wishlist"
                className="h-12 w-12 border border-[#D4C8B8] bg-white hover:border-[#152B1F] rounded-sm flex items-center justify-center text-[#152B1F]"
              >
                <Heart
                  className={`w-5 h-5 ${
                    wishlisted ? "fill-[#8C6239] text-[#8C6239]" : ""
                  }`}
                />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleBuyNow}
              className="w-full h-12 bg-[#152B1F] hover:bg-[#294D38] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.14em] rounded-sm transition-colors disabled:opacity-50"
            >
              Buy Now
            </button>
          </div>

          {/* Trust bar */}
          <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-[#566159]">
            <div className="flex items-center gap-2 p-3 bg-[#F6F1E9] rounded-sm border border-[#E6DCCF]">
              <Package className="w-4 h-4 text-[#8C6239] shrink-0" />
              <span>Small-batch sealed packaging</span>
            </div>
            <div className="flex items-center gap-2 p-3 bg-[#F6F1E9] rounded-sm border border-[#E6DCCF]">
              <ShieldCheck className="w-4 h-4 text-[#8C6239] shrink-0" />
              <span>UPI, Cards, NetBanking &amp; COD</span>
            </div>
          </div>

          {/* Ingredients, Specs & Storage */}
          <div className="pt-4 space-y-5 border-t border-[#DFD5C7]">
            {product.ingredients && product.ingredients.length > 0 && (
              <div>
                <h2 className="text-xs uppercase tracking-[0.14em] text-[#8C6239] font-semibold mb-2">
                  Ingredients
                </h2>
                <p className="text-sm text-[#1C231F]">
                  {product.ingredients.join(", ")}
                </p>
              </div>
            )}

            {product.specifications && product.specifications.length > 0 && (
              <div>
                <h2 className="text-xs uppercase tracking-[0.14em] text-[#8C6239] font-semibold mb-2">
                  Specifications
                </h2>
                <dl className="divide-y divide-[#EFE8DC] border border-[#E6DCCF] bg-white rounded-sm">
                  {product.specifications.map((spec, idx) => (
                    <div
                      key={idx}
                      className="px-4 py-2.5 flex items-center justify-between gap-4 text-sm"
                    >
                      <dt className="text-[#566159]">{spec.label}</dt>
                      <dd className="font-medium text-[#152B1F] text-right">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            <div>
              <h2 className="text-xs uppercase tracking-[0.14em] text-[#8C6239] font-semibold mb-2">
                Storage Instructions
              </h2>
              <p className="text-sm text-[#4D5850] leading-relaxed">
                {product.storageInstructions}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section
        id="reviews"
        className="mt-16 sm:mt-24 pt-12 border-t border-[#DFD5C7]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Review Form */}
          <div className="lg:col-span-5">
            <div className="bg-white border border-[#E6DCCF] rounded-sm p-6 sm:p-7">
              <p className="text-xs uppercase tracking-[0.14em] text-[#8C6239] font-semibold mb-1">
                Share Your Experience
              </p>
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#152B1F] mb-5">
                Write a Customer Review
              </h2>

              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#152B1F] mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    placeholder="e.g., Priya Sharma"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#152B1F] mb-1.5">
                    Rating
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRevRating(star)}
                        className="p-1"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= revRating
                              ? "fill-[#B58852] text-[#B58852]"
                              : "text-[#D4C8B8]"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#152B1F] mb-1">
                    Headline
                  </label>
                  <input
                    type="text"
                    value={revTitle}
                    onChange={(e) => setRevTitle(e.target.value)}
                    placeholder="Summary of your experience"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#152B1F] mb-1">
                    Review
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="How did you use this in your kitchen?"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm focus:outline-none focus:border-[#152B1F]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full py-3 bg-[#152B1F] hover:bg-[#294D38] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm transition-colors disabled:opacity-60"
                >
                  {submittingReview ? "Publishing..." : "Submit Review"}
                </button>
              </form>
            </div>
          </div>

          {/* Reviews List */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-baseline justify-between">
              <h2 className="font-serif-editorial text-3xl font-semibold text-[#152B1F]">
                Customer Reviews ({ratingCount})
              </h2>
              {ratingCount > 0 && (
                <span className="text-sm font-medium text-[#152B1F]">
                  {ratingAvg.toFixed(1)} out of 5
                </span>
              )}
            </div>

            {reviews.length === 0 ? (
              <div className="p-8 bg-white border border-[#E6DCCF] rounded-sm text-center text-sm text-[#566159]">
                No reviews yet. Be the first to share your kitchen notes!
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <article
                    key={r._id}
                    className="p-5 sm:p-6 bg-white border border-[#E6DCCF] rounded-sm space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: r.rating }).map((_, i) => (
                          <Star
                            key={i}
                            className="w-4 h-4 fill-[#B58852] text-[#B58852]"
                          />
                        ))}
                      </div>
                      <span className="text-xs text-[#8A8F85]">
                        {new Date(r.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>

                    {r.title && (
                      <h3 className="text-sm font-semibold text-[#152B1F]">
                        {r.title}
                      </h3>
                    )}
                    <p className="text-sm text-[#4D5850] leading-relaxed">
                      {r.comment}
                    </p>
                    <div className="pt-1 flex items-center gap-2 text-xs text-[#566159]">
                      <span className="font-medium text-[#152B1F]">
                        {r.authorName}
                      </span>
                      {r.isVerifiedPurchase && (
                        <span className="inline-flex items-center gap-1 text-[#294D38]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Verified Buyer
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 sm:mt-24 pt-12 border-t border-[#DFD5C7]">
          <h2 className="font-serif-editorial text-3xl font-semibold text-[#152B1F] mb-8">
            Pair With Your Pantry
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((rp) => (
              <ProductCard key={rp._id} product={rp} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
