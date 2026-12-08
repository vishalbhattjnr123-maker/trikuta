"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { CategoryDTO, ProductDTO } from "@/types/store";
import { ProductCard } from "./ProductCard";

interface ShopCatalogClientProps {
  initialProducts: ProductDTO[];
  categories: CategoryDTO[];
  initialCategory?: string;
  initialQuery?: string;
  initialSort?: string;
}

export function ShopCatalogClient({
  initialProducts,
  categories,
  initialCategory = "all",
  initialQuery = "",
  initialSort = "featured",
}: ShopCatalogClientProps) {
  const router = useRouter();

  const [products, setProducts] = useState<ProductDTO[]>(initialProducts);
  const [loading, setLoading] = useState(false);

  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState(initialSort);
  const [priceBucket, setPriceBucket] = useState<string>("all");
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    let minPrice = 0;
    let maxPrice = 0;
    if (priceBucket === "under-250") maxPrice = 250;
    else if (priceBucket === "250-500") {
      minPrice = 250;
      maxPrice = 500;
    } else if (priceBucket === "above-500") minPrice = 500;

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (category && category !== "all") params.set("category", category);
        if (query.trim()) params.set("q", query.trim());
        if (sort) params.set("sort", sort);
        if (minPrice > 0) params.set("minPrice", String(minPrice));
        if (maxPrice > 0) params.set("maxPrice", String(maxPrice));

        const res = await fetch(`/api/products?${params.toString()}`);
        const data = await res.json();
        if (!cancelled && res.ok) setProducts(data.products || []);
      } catch {
        // Ignore network errors
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [category, query, sort, priceBucket]);

  const updateUrl = (nextCat: string, nextQ: string, nextSort: string) => {
    const params = new URLSearchParams();
    if (nextCat && nextCat !== "all") params.set("category", nextCat);
    if (nextQ.trim()) params.set("q", nextQ.trim());
    if (nextSort && nextSort !== "featured") params.set("sort", nextSort);
    const qs = params.toString();
    router.replace(qs ? `/shop?${qs}` : "/shop", { scroll: false });
  };

  const resetAll = () => {
    setCategory("all");
    setQuery("");
    setSort("featured");
    setPriceBucket("all");
    router.replace("/shop", { scroll: false });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Header */}
      <div className="border-b border-[#DFD5C7] pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#8C6239] font-semibold mb-2">
            Trikuta Naturals Pantry
          </p>
          <h1 className="font-serif-editorial text-4xl sm:text-5xl font-semibold text-[#152B1F]">
            Shop All Staples
          </h1>
          <p className="mt-2 text-sm text-[#566159] max-w-xl">
            Small-batch grains, mountain pulses, cold-pressed oils, raw honey,
            and whole spices packed for daily culinary care.
          </p>
        </div>

        {/* Search & Sort bar */}
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#566159] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                updateUrl(category, e.target.value, sort);
              }}
              placeholder="Search products..."
              className="w-full pl-10 pr-8 py-2.5 bg-white border border-[#D4C8B8] rounded-sm text-sm text-[#1C231F] focus:outline-none focus:border-[#152B1F]"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  updateUrl(category, "", sort);
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#566159]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              updateUrl(category, query, e.target.value);
            }}
            aria-label="Sort products"
            className="px-3.5 py-2.5 bg-white border border-[#D4C8B8] rounded-sm text-sm text-[#1C231F] focus:outline-none focus:border-[#152B1F]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="bestseller">Sort: Bestsellers</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="newest">Newest Arrivals</option>
          </select>

          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            className="lg:hidden inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#152B1F] text-sm font-medium text-[#152B1F] rounded-sm"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Filters */}
        <aside
          className={`lg:col-span-3 space-y-8 ${
            filtersOpen ? "block" : "hidden lg:block"
          }`}
        >
          <div className="bg-white border border-[#E6DCCF] rounded-sm p-5 space-y-6">
            <div>
              <h2 className="text-xs uppercase tracking-[0.14em] text-[#8C6239] font-semibold mb-3">
                Categories
              </h2>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setCategory("all");
                    updateUrl("all", query, sort);
                  }}
                  className={`w-full text-left px-3 py-2 text-sm rounded-sm transition-colors ${
                    category === "all"
                      ? "bg-[#152B1F] text-[#FAF7F2] font-medium"
                      : "text-[#1C231F] hover:bg-[#F2EBE0]"
                  }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat._id}
                    type="button"
                    onClick={() => {
                      setCategory(cat.slug);
                      updateUrl(cat.slug, query, sort);
                    }}
                    className={`w-full text-left px-3 py-2 text-sm rounded-sm transition-colors ${
                      category === cat.slug
                        ? "bg-[#152B1F] text-[#FAF7F2] font-medium"
                        : "text-[#1C231F] hover:bg-[#F2EBE0]"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-5 border-t border-[#EFE8DC]">
              <h2 className="text-xs uppercase tracking-[0.14em] text-[#8C6239] font-semibold mb-3">
                Price Range
              </h2>
              <div className="space-y-1.5">
                {[
                  { id: "all", label: "All Prices" },
                  { id: "under-250", label: "Under ₹250" },
                  { id: "250-500", label: "₹250 – ₹500" },
                  { id: "above-500", label: "Above ₹500" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPriceBucket(opt.id)}
                    className={`w-full text-left px-3 py-2 text-sm rounded-sm transition-colors ${
                      priceBucket === opt.id
                        ? "bg-[#F2EBE0] text-[#152B1F] font-semibold border-l-2 border-[#152B1F]"
                        : "text-[#566159] hover:bg-[#FAF7F2]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {(category !== "all" || query || priceBucket !== "all") && (
              <button
                type="button"
                onClick={resetAll}
                className="w-full py-2 text-xs font-semibold uppercase tracking-wider text-[#8C6239] border border-[#DFD5C7] rounded-sm hover:bg-[#F2EBE0]"
              >
                Reset All Filters
              </button>
            )}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          <div className="flex items-center justify-between mb-5 text-xs text-[#566159]">
            <span>
              {loading
                ? "Updating selection..."
                : `Showing ${products.length} ${
                    products.length === 1 ? "product" : "products"
                  }`}
            </span>
          </div>

          {products.length === 0 ? (
            <div className="bg-white border border-[#E6DCCF] rounded-sm p-12 text-center">
              <p className="font-serif-editorial text-2xl text-[#152B1F] mb-2">
                No matching products found
              </p>
              <p className="text-sm text-[#566159] mb-6">
                Try clearing your search or selecting another price bracket.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="px-6 py-2.5 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm"
              >
                Show All Products
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
