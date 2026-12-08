import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Leaf, PackageCheck, Scale, Sparkles } from "lucide-react";
import { connectDB } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import SiteSettings from "@/models/SiteSettings";
import Category from "@/models/Category";
import Product from "@/models/Product";
import { StoreShell } from "@/components/StoreShell";
import { NewsletterSection } from "@/components/NewsletterSection";
import { InstagramIcon } from "@/components/SocialIcons";
import {
  HeroSwiper,
  CategorySwiper,
  ProductSwiper,
  TestimonialSwiper,
  SocialGallerySwiper,
} from "@/components/HomeSwipers";
import {
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
  FALLBACK_SETTINGS,
} from "@/lib/fallbackData";
import { CategoryDTO, ProductDTO, SiteSettingsDTO } from "@/types/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let settings: SiteSettingsDTO = FALLBACK_SETTINGS;
  let categories: CategoryDTO[] = FALLBACK_CATEGORIES;
  let allProducts: ProductDTO[] = FALLBACK_PRODUCTS;

  try {
    await connectDB();
    await ensureSeeded();

    const [settingsDoc, categoryDocs, allProductsDocs] = await Promise.all([
      SiteSettings.findOne({ key: "main" }).lean(),
      Category.find({ isActive: true }).sort({ displayOrder: 1 }).lean(),
      Product.find({ isActive: true })
        .populate("category", "name slug")
        .sort({ isBestSeller: -1, isFeatured: -1, createdAt: -1 })
        .lean(),
    ]);

    if (settingsDoc) settings = JSON.parse(JSON.stringify(settingsDoc));
    if (categoryDocs.length > 0)
      categories = JSON.parse(JSON.stringify(categoryDocs));
    if (allProductsDocs.length > 0)
      allProducts = JSON.parse(JSON.stringify(allProductsDocs));
  } catch {
    // Graceful fallback when MongoDB is not connected yet (e.g. initial cloud preview)
  }

  const bestSellers = allProducts.filter((p) => p.isBestSeller);
  const featured = allProducts.filter((p) => p.isFeatured);

  const pillars = [
    {
      icon: Scale,
      title: "Careful Sorting & Grading",
      body: "Grains and pulses are cleaned and size-graded gently without harsh chemical washes or artificial shine.",
    },
    {
      icon: PackageCheck,
      title: "Small-Batch Packing",
      body: "Packed in measured batches so spices, kahwa, oils, and flours retain natural aroma rather than sitting months in bulk warehouses.",
    },
    {
      icon: Leaf,
      title: "Honest Ingredient Lists",
      body: "Straightforward, clear single-ingredient pantry staples with zero hidden fillers or artificial dyes.",
    },
    {
      icon: Sparkles,
      title: "Protective Packaging",
      body: "Sealed jars, food-grade pouches, and lined boxes chosen to shield delicate spices, salts, and grains from moisture.",
    },
  ];

  return (
    <StoreShell>
      {/* 1. Editorial Hero Swiper */}
      <HeroSwiper settings={settings} />

      {/* 2. Luxury Craft & Trust Strip */}
      <div className="bg-[#152B1F] text-[#FAF7F2] border-b border-[#234232]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-center sm:justify-between gap-x-6 gap-y-2 text-[11px] sm:text-xs tracking-[0.14em] uppercase">
          <span>Small-Batch Packed in Jammu</span>
          <span className="hidden sm:inline text-[#C9A679]">•</span>
          <span>Unpolished Heirloom Grains</span>
          <span className="hidden md:inline text-[#C9A679]">•</span>
          <span>Zero Artificial Colours</span>
          <span className="hidden lg:inline text-[#C9A679]">•</span>
          <span className="hidden lg:inline">
            Complimentary Shipping Above ₹999
          </span>
        </div>
      </div>

      {/* 3. Featured Categories Swiper */}
      <section className="py-16 sm:py-20 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#8C6239] font-semibold mb-2">
                Curated Pantry
              </p>
              <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#152B1F]">
                Explore by Category
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#152B1F] hover:text-[#8C6239] transition-colors"
            >
              View Entire Collection <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <CategorySwiper categories={categories} />
        </div>
      </section>

      {/* 4. Interactive Filterable Best-Selling Products Swiper */}
      <section className="py-16 sm:py-20 bg-[#F4EEE4] border-y border-[#DFD5C7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#8C6239] font-semibold mb-2">
                Signature Trikuta Packs
              </p>
              <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#152B1F]">
                Best-Selling Pantry Staples
              </h2>
            </div>
            <Link
              href="/shop?sort=bestseller"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#152B1F] hover:text-[#8C6239] transition-colors"
            >
              Shop All Bestsellers <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <ProductSwiper
            products={allProducts.length > 0 ? allProducts : bestSellers}
            enableFilterTabs
          />
        </div>
      </section>

      {/* 5. Dual Editorial Spotlight: Jammu Heritage Favorites */}
      <section className="py-16 sm:py-20 bg-[#FAF7F2] border-b border-[#DFD5C7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            <Link
              href="/products/kashmiri-kahwa"
              className="group grid grid-cols-1 sm:grid-cols-12 bg-[#F4EEE4] border border-[#E2D6C5] rounded-sm overflow-hidden hover:shadow-lg transition-all"
            >
              <div className="sm:col-span-5 relative aspect-square sm:aspect-auto bg-[#FBF9F5]">
                <Image
                  src="/images/tn-kahwa.webp"
                  alt="Trikuta Naturals Kashmiri Kahwa"
                  fill
                  sizes="(max-width: 640px) 100vw, 25vw"
                  className="object-contain p-3 transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-4">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#8C6239] font-semibold">
                    Regional Classic
                  </span>
                  <h3 className="mt-2 font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#152B1F]">
                    Kashmiri Kahwa
                  </h3>
                  <p className="mt-2 text-sm text-[#4D5850] leading-relaxed">
                    Fragrant green tea leaves layered with green cardamom,
                    cinnamon, and saffron strands in a 200 g gift-ready box.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#152B1F] group-hover:text-[#8C6239]">
                  Explore Kahwa <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>

            <Link
              href="/products/jammu-special-anardana"
              className="group grid grid-cols-1 sm:grid-cols-12 bg-[#F4EEE4] border border-[#E2D6C5] rounded-sm overflow-hidden hover:shadow-lg transition-all"
            >
              <div className="sm:col-span-5 relative aspect-square sm:aspect-auto bg-gradient-to-b from-[#F8F4EC] to-[#EFE8DA]">
                <Image
                  src="/images/tn-anardana.webp"
                  alt="Trikuta Naturals Jammu Special Anardana"
                  fill
                  sizes="(max-width: 640px) 100vw, 25vw"
                  className="object-contain p-4 mix-blend-multiply transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-4">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#8C6239] font-semibold">
                    Jammu Special
                  </span>
                  <h3 className="mt-2 font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#152B1F]">
                    Sun-Dried Anardana
                  </h3>
                  <p className="mt-2 text-sm text-[#4D5850] leading-relaxed">
                    Whole wild pomegranate seeds bringing crisp natural tang to
                    chutneys, rajma, and everyday home cooking.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#152B1F] group-hover:text-[#8C6239]">
                  Explore Anardana <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Featured Seasonal Collection Swiper */}
      {featured.length > 0 && (
        <section className="py-16 sm:py-20 bg-[#FAF7F2] border-b border-[#DFD5C7]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[#8C6239] font-semibold mb-2">
                  From Our Pantry Shelves
                </p>
                <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#152B1F]">
                  Featured Collection
                </h2>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#152B1F] hover:text-[#8C6239] transition-colors"
              >
                Explore All Products <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <ProductSwiper products={featured} />
          </div>
        </section>
      )}

      {/* 7. Why Choose Trikuta Naturals */}
      <section className="py-16 sm:py-20 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs uppercase tracking-[0.16em] text-[#8C6239] font-semibold mb-2">
              The Trikuta Standard
            </p>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#152B1F]">
              Why Households Choose Trikuta Naturals
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="p-6 bg-[#F6F1E9] border border-[#E6DCCF] rounded-sm space-y-3"
                >
                  <div className="w-10 h-10 rounded-sm bg-[#152B1F] text-[#FAF7F2] flex items-center justify-center">
                    <Icon className="w-5 h-5 stroke-[1.6]" />
                  </div>
                  <h3 className="font-serif-editorial text-2xl font-semibold text-[#152B1F]">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#566159] leading-relaxed">
                    {pillar.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Our Story / Brand Philosophy */}
      <section className="py-16 sm:py-24 bg-[#152B1F] text-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] rounded-sm overflow-hidden border border-[#FAF7F2]/15">
                <Image
                  src={settings?.storyImage || "/images/story-harvest.webp"}
                  alt="Harvesting and sorting natural grains"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs uppercase tracking-[0.18em] text-[#C9A679] font-semibold">
                Our Story &amp; Philosophy
              </p>
              <h2 className="font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight">
                {settings?.storyTitle}
              </h2>
              <p className="text-base text-[#D7CFC2] leading-relaxed">
                {settings?.storyBody}
              </p>
              <div className="pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#C9A679] hover:bg-[#B58852] text-[#152B1F] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm transition-colors"
                >
                  Read Our Full Story <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Natural Sourcing & Quality */}
      <section className="py-16 sm:py-24 bg-[#FAF7F2] border-b border-[#DFD5C7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1 space-y-6">
              <p className="text-xs uppercase tracking-[0.18em] text-[#8C6239] font-semibold">
                Preparation &amp; Quality
              </p>
              <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#152B1F] leading-tight">
                {settings?.sourcingTitle}
              </h2>
              <p className="text-base text-[#4D5850] leading-relaxed">
                {settings?.sourcingBody}
              </p>
              <ul className="space-y-3 text-sm text-[#1C231F] pt-1">
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8C6239] mt-2 shrink-0" />
                  <span>
                    Pulses and rice are kept unpolished, without oil or talc
                    coatings.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8C6239] mt-2 shrink-0" />
                  <span>
                    Spices, salts, and kahwa blends are packed in moisture-safe
                    small batches.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8C6239] mt-2 shrink-0" />
                  <span>
                    Clear storage guidance and packing details on every item.
                  </span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <div className="relative aspect-[4/3] rounded-sm overflow-hidden border border-[#DFD5C7] bg-[#F2EBE0]">
                <Image
                  src={
                    settings?.sourcingImage || "/images/sourcing-stone-mill.webp"
                  }
                  alt="Stone-milled whole grain preparation"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Customer Testimonials Swiper */}
      {settings?.testimonials && settings.testimonials.length > 0 && (
        <section className="py-16 sm:py-20 bg-[#F4EEE4] border-b border-[#DFD5C7]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <p className="text-xs uppercase tracking-[0.16em] text-[#8C6239] font-semibold mb-2">
                Kitchen Notes
              </p>
              <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#152B1F]">
                From Homes Across India
              </h2>
            </div>

            <TestimonialSwiper testimonials={settings.testimonials} />
          </div>
        </section>
      )}

      {/* 11. Social / Pantry Journal Gallery Swiper */}
      {settings?.socialGallery && settings.socialGallery.length > 0 && (
        <section className="py-16 sm:py-20 bg-[#FAF7F2]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[#8C6239] font-semibold mb-2">
                  @trikutanaturals
                </p>
                <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#152B1F]">
                  Inside the Kitchen
                </h2>
              </div>
              <a
                href={settings.instagramUrl || "https://instagram.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#152B1F] hover:text-[#8C6239]"
              >
                <InstagramIcon className="w-4 h-4" />
                Follow on Instagram
              </a>
            </div>

            <SocialGallerySwiper posts={settings.socialGallery} />
          </div>
        </section>
      )}

      {/* 12. Newsletter */}
      <NewsletterSection />
    </StoreShell>
  );
}
