"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Heart, Star, ShoppingBag } from "lucide-react";
import { ProductDTO } from "@/types/store";
import { formatINR, getDiscountPercent } from "@/lib/format";
import { useStore } from "./StoreProvider";

interface ProductCardProps {
  product: ProductDTO;
}

export function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isWishlisted } = useStore();

  const defaultVariant = product.variants[0];
  const price = defaultVariant?.price ?? product.price;
  const compareAt = defaultVariant?.compareAtPrice ?? product.compareAtPrice;
  const discountPct = getDiscountPercent(price, compareAt);
  const categoryName =
    typeof product.category === "object" && product.category
      ? product.category.name
      : "Pantry Staple";
  const wishlisted = isWishlisted(product._id);
  const outOfStock = !defaultVariant || defaultVariant.stock <= 0;
  const primaryImage = product.images[0] || "/images/cat-grains.webp";
  const isPackagedShot =
    primaryImage.includes("/tn-") ||
    /\/images\/[2-6]\.jpeg$/i.test(primaryImage);
  const isWhiteBgPack =
    primaryImage.includes("tn-rajma") || primaryImage.includes("tn-anardana");

  const handleBuyNow = () => {
    if (outOfStock) return;
    addToCart(product, defaultVariant, 1, false);
    router.push("/checkout");
  };

  return (
    <article className="group h-full flex flex-col bg-white border border-[#E6DCCF] rounded-sm overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      {/* Image */}
      <div
        className={`relative aspect-[4/5] overflow-hidden ${
          isWhiteBgPack
            ? "bg-gradient-to-b from-[#F8F4EC] to-[#EFE8DA]"
            : isPackagedShot
              ? "bg-[#FBF9F5]"
              : "bg-[#F2EBE0]"
        }`}
      >
        <Link
          href={`/products/${product.slug}`}
          className="relative block w-full h-full"
        >
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={`transition-transform duration-700 ease-out group-hover:scale-105 ${
              isWhiteBgPack
                ? "object-contain p-4 mix-blend-multiply"
                : isPackagedShot
                  ? "object-contain p-2.5"
                  : "object-cover"
            }`}
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {discountPct > 0 && (
            <span className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] bg-[#152B1F] text-[#FAF7F2] rounded-xs">
              Save {discountPct}%
            </span>
          )}
          {product.isBestSeller && (
            <span className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] bg-[#FAF7F2]/95 text-[#8C6239] border border-[#DFD5C7] rounded-xs">
              Bestseller
            </span>
          )}
        </div>

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product._id)}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#FAF7F2]/90 backdrop-blur-xs border border-[#DFD5C7] flex items-center justify-center text-[#152B1F] hover:bg-white transition-colors"
        >
          <Heart
            className={`w-4 h-4 ${
              wishlisted ? "fill-[#8C6239] text-[#8C6239]" : "stroke-[1.6]"
            }`}
          />
        </button>
      </div>

      {/* Details */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] uppercase tracking-[0.1em] text-[#8C6239] font-medium">
              {categoryName}
            </span>
            {product.ratingCount > 0 && (
              <span className="inline-flex items-center gap-1 text-xs text-[#566159]">
                <Star className="w-3.5 h-3.5 fill-[#B58852] text-[#B58852]" />
                {product.ratingAvg.toFixed(1)}
              </span>
            )}
          </div>

          <Link href={`/products/${product.slug}`}>
            <h3 className="font-serif-editorial text-xl font-semibold text-[#152B1F] group-hover:text-[#8C6239] transition-colors leading-snug line-clamp-2">
              {product.name}
            </h3>
          </Link>

          <p className="mt-1.5 text-xs text-[#566159] line-clamp-2 leading-relaxed">
            {product.shortDescription}
          </p>
        </div>

        <div className="space-y-3 pt-1">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="text-base font-semibold text-[#152B1F]">
                {formatINR(price)}
              </span>
              {compareAt && compareAt > price && (
                <span className="text-xs text-[#8A8F85] line-through">
                  {formatINR(compareAt)}
                </span>
              )}
            </div>
            {defaultVariant && (
              <span className="text-[11px] px-2 py-0.5 bg-[#F2EBE0] text-[#566159] rounded-xs">
                {defaultVariant.label}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product, defaultVariant, 1, true)}
              className="py-2.5 px-3 inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] border border-[#152B1F] text-[#152B1F] rounded-sm hover:bg-[#152B1F] hover:text-[#FAF7F2] transition-colors disabled:opacity-50"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              {outOfStock ? "Sold Out" : "Add to Cart"}
            </button>
            <button
              type="button"
              disabled={outOfStock}
              onClick={handleBuyNow}
              className="py-2.5 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] bg-[#152B1F] text-[#FAF7F2] rounded-sm hover:bg-[#294D38] transition-colors disabled:opacity-50"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
