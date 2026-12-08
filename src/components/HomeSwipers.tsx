"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination, EffectFade } from "swiper/modules";
import type { Swiper as SwiperInstance } from "swiper";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { CategoryDTO, ProductDTO, SiteSettingsDTO } from "@/types/store";
import { ProductCard } from "./ProductCard";

interface HeroSwiperProps {
  settings: SiteSettingsDTO;
}

export function HeroSwiper({ settings }: HeroSwiperProps) {
  const swiperRef = useRef<SwiperInstance | null>(null);

  const slides = [
    {
      eyebrow: "Trikuta Naturals • Jammu & Himalayan Pantry",
      title: settings.heroTitle || "Nature's Goodness in Every Grain.",
      subtitle:
        settings.heroSubtitle ||
        "Carefully cleaned heirloom rajma, aromatic kahwa, raw honey, and pantry spices packed in small batches for Indian kitchens.",
      image: "/images/tn-rajma.webp",
      isWhiteBgPack: true,
      isPackaged: true,
      badgeLabel: "Trikuta Natural Rajma",
      badgeMeta: "500 g & 1 kg Packs • From ₹185",
      primaryHref: "/shop",
      primaryText: settings.heroPrimaryCtaText || "Shop Now",
      secondaryHref: "/products/heirloom-red-rajma",
      secondaryText: "View Natural Rajma",
    },
    {
      eyebrow: "Jammu & Himalayan Heritage",
      title: "Kashmiri Kahwa & Sun-Dried Anardana.",
      subtitle:
        "Warm aromatic saffron-cardamom kahwa and tangy Jammu Anardana—thoughtfully prepared and sealed in airtight packs.",
      image: "/images/tn-kahwa.webp",
      isWhiteBgPack: false,
      isPackaged: true,
      badgeLabel: "Kashmiri Kahwa",
      badgeMeta: "200 g Signature Box • ₹340",
      primaryHref: "/shop?category=whole-spices",
      primaryText: "Explore Spices & Kahwa",
      secondaryHref: "/products/kashmiri-kahwa",
      secondaryText: "Shop Kashmiri Kahwa",
    },
    {
      eyebrow: "Everyday Kitchen Essentials",
      title: "Pure Pink Salt, Pudina & Dry Mango Powder.",
      subtitle:
        "Crisp everyday seasonings and mineral-rich Himalayan pink salt—cleanly packed with transparent single-ingredient clarity.",
      image: settings.heroImage || "/images/hero-trikuta.webp",
      isWhiteBgPack: false,
      isPackaged: false,
      badgeLabel: "Whole Pantry Range",
      badgeMeta: "Small-Batch Packed • Pan-India",
      primaryHref: "/shop",
      primaryText: settings.heroSecondaryCtaText || "Explore Products",
      secondaryHref: "/about",
      secondaryText: "Our Philosophy",
    },
  ];

  return (
    <section className="relative bg-gradient-to-b from-[#F5EFE6] to-[#FAF7F2] border-b border-[#DFD5C7] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8 sm:pt-14 sm:pb-12 lg:pt-16 lg:pb-14">
        <Swiper
          modules={[Autoplay, Pagination, EffectFade]}
          effect="fade"
          fadeEffect={{ crossFade: true }}
          autoplay={{ delay: 5500, disableOnInteraction: false }}
          loop
          pagination={{ clickable: true }}
          onSwiper={(s) => {
            swiperRef.current = s;
          }}
          className="trikuta-swiper !pb-11"
        >
          {slides.map((slide, idx) => (
            <SwiperSlide key={idx}>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                <div className="lg:col-span-6 space-y-5 sm:space-y-6">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#EAE0D2]/90 border border-[#D8CBB8] rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#152B1F]" />
                    <span className="text-[11px] uppercase tracking-[0.16em] text-[#152B1F] font-semibold">
                      {slide.eyebrow}
                    </span>
                  </div>

                  <h1 className="font-serif-editorial text-4xl sm:text-5xl lg:text-[3.6rem] font-semibold text-[#152B1F] leading-[1.06]">
                    {slide.title}
                  </h1>

                  <p className="text-base sm:text-[17px] text-[#4D5850] leading-relaxed max-w-xl">
                    {slide.subtitle}
                  </p>

                  <div className="flex flex-wrap items-center gap-3.5 pt-1">
                    <Link
                      href={slide.primaryHref}
                      className="px-7 py-3.5 bg-[#152B1F] hover:bg-[#294D38] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.14em] rounded-sm inline-flex items-center gap-2 shadow-sm transition-all"
                    >
                      {slide.primaryText}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href={slide.secondaryHref}
                      className="px-7 py-3.5 border border-[#152B1F]/40 bg-white/60 hover:bg-[#152B1F] hover:text-[#FAF7F2] text-[#152B1F] text-xs font-semibold uppercase tracking-[0.14em] rounded-sm transition-all"
                    >
                      {slide.secondaryText}
                    </Link>
                  </div>

                  <div className="pt-5 grid grid-cols-3 gap-4 border-t border-[#DFD5C7] max-w-lg">
                    <div>
                      <p className="font-serif-editorial text-xl sm:text-2xl font-semibold text-[#152B1F]">
                        Small Batch
                      </p>
                      <p className="text-xs text-[#566159]">Freshly packed lots</p>
                    </div>
                    <div>
                      <p className="font-serif-editorial text-xl sm:text-2xl font-semibold text-[#152B1F]">
                        Unpolished
                      </p>
                      <p className="text-xs text-[#566159]">Natural grain texture</p>
                    </div>
                    <div>
                      <p className="font-serif-editorial text-xl sm:text-2xl font-semibold text-[#152B1F]">
                        Pan-India
                      </p>
                      <p className="text-xs text-[#566159]">Tracked delivery</p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div
                    className={`relative aspect-[5/4] sm:aspect-[4/3] rounded-md overflow-hidden border border-[#DED2C0] shadow-[0_24px_60px_-20px_rgba(21,43,31,0.18)] ${
                      slide.isWhiteBgPack
                        ? "bg-[radial-gradient(circle_at_center,#FBF8F3_0%,#EFE6D8_72%,#E5D9C5_100%)]"
                        : "bg-[#EAE0D2]"
                    }`}
                  >
                    <Image
                      src={slide.image}
                      alt={slide.title}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className={
                        slide.isWhiteBgPack
                          ? "object-contain p-6 sm:p-8 mix-blend-multiply drop-shadow-[0_18px_24px_rgba(21,43,31,0.14)]"
                          : slide.isPackaged
                            ? "object-cover object-center"
                            : "object-cover"
                      }
                    />

                    {/* Subtle Floating Editorial Tag */}
                    <Link
                      href={slide.secondaryHref}
                      className="absolute bottom-4 left-4 right-4 sm:right-auto sm:min-w-[260px] bg-[#FAF7F2]/92 backdrop-blur-md border border-[#DFD5C7] rounded-sm px-4 py-3 flex items-center justify-between gap-4 hover:bg-white transition-colors shadow-sm"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#152B1F]">
                          {slide.badgeLabel}
                        </p>
                        <p className="text-[11px] text-[#8C6239]">
                          {slide.badgeMeta}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#152B1F] shrink-0" />
                    </Link>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Clean Aligned Navigation Controls */}
        <div className="hidden lg:flex items-center justify-end gap-2 -mt-9 relative z-10 pointer-events-none">
          <button
            type="button"
            onClick={() => swiperRef.current?.slidePrev()}
            aria-label="Previous hero slide"
            className="pointer-events-auto w-9 h-9 rounded-full border border-[#152B1F]/25 bg-[#FAF7F2] hover:bg-[#152B1F] hover:text-[#FAF7F2] flex items-center justify-center transition-colors shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => swiperRef.current?.slideNext()}
            aria-label="Next hero slide"
            className="pointer-events-auto w-9 h-9 rounded-full border border-[#152B1F]/25 bg-[#FAF7F2] hover:bg-[#152B1F] hover:text-[#FAF7F2] flex items-center justify-center transition-colors shadow-xs"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

export function CategorySwiper({ categories }: { categories: CategoryDTO[] }) {
  const swiperRef = useRef<SwiperInstance | null>(null);

  return (
    <div className="relative">
      <div className="flex items-center justify-end gap-2 mb-4">
        <button
          type="button"
          onClick={() => swiperRef.current?.slidePrev()}
          aria-label="Previous categories"
          className="w-9 h-9 rounded-full border border-[#D4C8B8] bg-white hover:bg-[#152B1F] hover:text-[#FAF7F2] text-[#152B1F] flex items-center justify-center transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => swiperRef.current?.slideNext()}
          aria-label="Next categories"
          className="w-9 h-9 rounded-full border border-[#D4C8B8] bg-white hover:bg-[#152B1F] hover:text-[#FAF7F2] text-[#152B1F] flex items-center justify-center transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        spaceBetween={18}
        slidesPerView={1.45}
        autoplay={{ delay: 4200, disableOnInteraction: true }}
        pagination={{ clickable: true }}
        breakpoints={{
          480: { slidesPerView: 2.2 },
          768: { slidesPerView: 3.2 },
          1024: { slidesPerView: 5 },
          1280: { slidesPerView: 6 },
        }}
        onSwiper={(s) => {
          swiperRef.current = s;
        }}
        className="trikuta-swiper !pb-10"
      >
        {categories.map((cat) => {
          const isPackaged = cat.image.includes("/tn-");
          return (
            <SwiperSlide key={cat._id}>
              <Link
                href={`/shop?category=${cat.slug}`}
                className="group block bg-white border border-[#E6DCCF] rounded-sm overflow-hidden hover:shadow-md transition-all"
              >
                <div
                  className={`relative aspect-[4/5] overflow-hidden ${
                    isPackaged ? "bg-[#FBF9F5]" : "bg-[#F2EBE0]"
                  }`}
                >
                  <Image
                    src={cat.image || "/images/cat-grains.webp"}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 60vw, (max-width: 1024px) 33vw, 18vw"
                    className={`transition-transform duration-700 ease-out group-hover:scale-105 ${
                      isPackaged ? "object-contain p-3" : "object-cover"
                    }`}
                  />
                </div>
                <div className="p-3.5 text-center">
                  <h3 className="font-serif-editorial text-lg font-semibold text-[#152B1F] group-hover:text-[#8C6239] transition-colors">
                    {cat.name}
                  </h3>
                </div>
              </Link>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </div>
  );
}

export function ProductSwiper({
  products,
  enableFilterTabs = false,
}: {
  products: ProductDTO[];
  enableFilterTabs?: boolean;
}) {
  const swiperRef = useRef<SwiperInstance | null>(null);
  const [activeFilter, setActiveFilter] = useState("all");

  const filteredProducts = useMemo(() => {
    if (!enableFilterTabs || activeFilter === "all") return products;
    return products.filter((p) => {
      const catSlug =
        typeof p.category === "object" && p.category ? p.category.slug : "";
      if (activeFilter === "spices") return catSlug === "whole-spices";
      if (activeFilter === "grains")
        return catSlug === "heirloom-grains" || catSlug === "mountain-pulses";
      if (activeFilter === "pantry")
        return (
          catSlug === "ghee-and-flours" ||
          catSlug === "raw-forest-honey" ||
          catSlug === "cold-pressed-oils"
        );
      return true;
    });
  }, [products, activeFilter, enableFilterTabs]);

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        {enableFilterTabs ? (
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: "All Signature Packs" },
              { id: "spices", label: "Spices & Kahwa" },
              { id: "grains", label: "Rajma & Grains" },
              { id: "pantry", label: "Salts, Honey & Oils" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveFilter(tab.id);
                  swiperRef.current?.slideTo(0);
                }}
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] rounded-full border transition-all ${
                  activeFilter === tab.id
                    ? "bg-[#152B1F] text-[#FAF7F2] border-[#152B1F]"
                    : "bg-[#FAF7F2] text-[#1C231F] border-[#D4C8B8] hover:border-[#152B1F]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => swiperRef.current?.slidePrev()}
            aria-label="Previous products"
            className="w-10 h-10 rounded-full border border-[#D4C8B8] bg-[#FAF7F2] hover:bg-[#152B1F] hover:text-[#FAF7F2] text-[#152B1F] flex items-center justify-center transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => swiperRef.current?.slideNext()}
            aria-label="Next products"
            className="w-10 h-10 rounded-full border border-[#D4C8B8] bg-[#FAF7F2] hover:bg-[#152B1F] hover:text-[#FAF7F2] text-[#152B1F] flex items-center justify-center transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        spaceBetween={20}
        slidesPerView={1.15}
        autoplay={{ delay: 4800, disableOnInteraction: true }}
        pagination={{ clickable: true }}
        breakpoints={{
          540: { slidesPerView: 2 },
          900: { slidesPerView: 3 },
          1200: { slidesPerView: 4 },
        }}
        onSwiper={(s) => {
          swiperRef.current = s;
        }}
        className="trikuta-swiper !pb-12"
      >
        {filteredProducts.map((product) => (
          <SwiperSlide key={product._id} className="!h-auto">
            <ProductCard product={product} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}

export function TestimonialSwiper({
  testimonials,
}: {
  testimonials: SiteSettingsDTO["testimonials"];
}) {
  const active = (testimonials || []).filter((t) => t.isActive !== false);
  if (active.length === 0) return null;

  return (
    <Swiper
      modules={[Autoplay, Pagination]}
      spaceBetween={24}
      slidesPerView={1}
      autoplay={{ delay: 5000, disableOnInteraction: true }}
      pagination={{ clickable: true }}
      breakpoints={{
        768: { slidesPerView: 2 },
        1024: { slidesPerView: 3 },
      }}
      className="trikuta-swiper !pb-11"
    >
      {active.map((t, idx) => (
        <SwiperSlide key={t._id || idx} className="!h-auto">
          <blockquote className="h-full bg-[#FAF7F2] border border-[#E6DCCF] rounded-sm p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center gap-1 mb-4">
                {Array.from({ length: t.rating || 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 fill-[#B58852] text-[#B58852]"
                  />
                ))}
              </div>
              <p className="text-sm sm:text-base text-[#1C231F] leading-relaxed">
                &ldquo;{t.quote}&rdquo;
              </p>
            </div>
            <footer className="pt-4 border-t border-[#EFE8DC] flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-[#152B1F]">
                  {t.name}
                </p>
                <p className="text-xs text-[#566159]">{t.location}</p>
              </div>
              {t.productTag && (
                <span className="text-[11px] px-2.5 py-1 bg-[#F2EBE0] text-[#8C6239] rounded-xs">
                  {t.productTag}
                </span>
              )}
            </footer>
          </blockquote>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}

export function SocialGallerySwiper({
  posts,
}: {
  posts: SiteSettingsDTO["socialGallery"];
}) {
  if (!posts || posts.length === 0) return null;

  return (
    <Swiper
      modules={[Autoplay, Pagination]}
      spaceBetween={18}
      slidesPerView={1.35}
      autoplay={{ delay: 4500, disableOnInteraction: true }}
      pagination={{ clickable: true }}
      breakpoints={{
        560: { slidesPerView: 2.3 },
        900: { slidesPerView: 4 },
      }}
      className="trikuta-swiper !pb-10"
    >
      {posts.map((post, idx) => {
        const isWhiteBg =
          post.image.includes("tn-rajma") || post.image.includes("tn-anardana");
        const isPackaged = post.image.includes("/tn-");
        return (
          <SwiperSlide key={post._id || idx}>
            <Link
              href={post.link || "/shop"}
              className={`group block relative aspect-square border border-[#E6DCCF] rounded-sm overflow-hidden ${
                isWhiteBg
                  ? "bg-gradient-to-b from-[#F8F4EC] to-[#EFE8DA]"
                  : isPackaged
                    ? "bg-[#FBF9F5]"
                    : "bg-[#F2EBE0]"
              }`}
            >
              <Image
                src={post.image}
                alt={post.caption || "Trikuta Naturals kitchen"}
                fill
                sizes="(max-width: 640px) 70vw, 25vw"
                className={`transition-transform duration-700 group-hover:scale-105 ${
                  isWhiteBg
                    ? "object-contain p-4 mix-blend-multiply"
                    : isPackaged
                      ? "object-contain p-2.5"
                      : "object-cover"
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                <p className="text-xs text-white leading-snug">{post.caption}</p>
              </div>
            </Link>
          </SwiperSlide>
        );
      })}
    </Swiper>
  );
}
