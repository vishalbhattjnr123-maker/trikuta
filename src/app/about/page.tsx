import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { connectDB } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import SiteSettings from "@/models/SiteSettings";
import { StoreShell } from "@/components/StoreShell";
import { FALLBACK_SETTINGS } from "@/lib/fallbackData";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Story & Philosophy",
  description:
    "Learn about Trikuta Naturals — our focus on unhurried cleaning, small-batch packing, and honest everyday pantry staples.",
};

export default async function AboutPage() {
  let settings = FALLBACK_SETTINGS;
  try {
    await connectDB();
    await ensureSeeded();
    const settingsDoc = await SiteSettings.findOne({ key: "main" }).lean();
    if (settingsDoc) settings = JSON.parse(JSON.stringify(settingsDoc));
  } catch {
    // Fallback to static editorial copy if DB is unreachable
  }

  return (
    <StoreShell>
      {/* Hero */}
      <section className="bg-[#F4EEE4] border-b border-[#DFD5C7] py-16 sm:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-5">
          <p className="text-xs uppercase tracking-[0.18em] text-[#8C6239] font-semibold">
            About Trikuta Naturals
          </p>
          <h1 className="font-serif-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#152B1F] leading-tight">
            Nature&apos;s Goodness in Every Grain.
          </h1>
          <p className="text-base sm:text-lg text-[#4D5850] leading-relaxed max-w-2xl mx-auto">
            A calm, practical commitment to everyday pantry staples—cleaned
            gently, packed in small batches, and labelled honestly for Indian
            home cooking.
          </p>
        </div>
      </section>

      {/* Editorial Story Split */}
      <section className="py-16 sm:py-24 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] rounded-sm overflow-hidden border border-[#DFD5C7]">
              <Image
                src={settings?.storyImage || "/images/story-harvest.webp"}
                alt="Traditional grain sorting and harvest"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs uppercase tracking-[0.16em] text-[#8C6239] font-semibold">
              Why We Started
            </p>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#152B1F]">
              {settings?.storyTitle ||
                "Rooted in patience, honest ingredients, and careful preparation."}
            </h2>
            <p className="text-base text-[#4D5850] leading-relaxed">
              {settings?.storyBody}
            </p>
            <p className="text-base text-[#4D5850] leading-relaxed">
              From Jammu&apos;s culinary traditions to kitchens across India, we
              believe staple ingredients deserve quiet attention: choosing
              dependable lots, avoiding unnecessary cosmetic polishing, and
              giving every household straightforward storage and preparation
              notes.
            </p>
          </div>
        </div>
      </section>

      {/* Editorial Principles */}
      <section className="py-16 sm:py-20 bg-[#152B1F] text-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs uppercase tracking-[0.16em] text-[#C9A679] font-semibold mb-2">
              How We Work
            </p>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold">
              Three Quiet Commitments
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border-t border-[#FAF7F2]/25 pt-6 space-y-3">
              <span className="font-serif-editorial text-3xl text-[#C9A679]">
                01
              </span>
              <h3 className="font-serif-editorial text-2xl font-semibold">
                Minimal Intervention
              </h3>
              <p className="text-sm text-[#D7CFC2] leading-relaxed">
                We prefer mechanical cleaning and careful grading over heavy
                bleaching, artificial sheen, or oil-polishing on pulses and
                rice.
              </p>
            </div>
            <div className="border-t border-[#FAF7F2]/25 pt-6 space-y-3">
              <span className="font-serif-editorial text-3xl text-[#C9A679]">
                02
              </span>
              <h3 className="font-serif-editorial text-2xl font-semibold">
                Measured Small Batches
              </h3>
              <p className="text-sm text-[#D7CFC2] leading-relaxed">
                Flours, cold-pressed oils, and ground spices are prepared and
                packed in smaller cycles so aroma and freshness remain intact.
              </p>
            </div>
            <div className="border-t border-[#FAF7F2]/25 pt-6 space-y-3">
              <span className="font-serif-editorial text-3xl text-[#C9A679]">
                03
              </span>
              <h3 className="font-serif-editorial text-2xl font-semibold">
                Transparent Labelling
              </h3>
              <p className="text-sm text-[#D7CFC2] leading-relaxed">
                Every product lists its exact ingredient, pack weight, and
                practical storage advice—without exaggerated marketing claims.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Kitchen Craftsmanship Split */}
      <section className="py-16 sm:py-24 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs uppercase tracking-[0.16em] text-[#8C6239] font-semibold">
              In Practice
            </p>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#152B1F]">
              {settings?.sourcingTitle ||
                "Careful selection and small-batch packing."}
            </h2>
            <p className="text-base text-[#4D5850] leading-relaxed">
              {settings?.sourcingBody}
            </p>
            <div className="pt-3 flex flex-wrap gap-3">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm"
              >
                Explore the Pantry <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 border border-[#152B1F] text-[#152B1F] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm"
              >
                Speak With Us
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] rounded-sm overflow-hidden border border-[#DFD5C7]">
              <Image
                src={
                  settings?.sourcingImage || "/images/sourcing-stone-mill.webp"
                }
                alt="Freshly milled whole wheat flour"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </StoreShell>
  );
}
