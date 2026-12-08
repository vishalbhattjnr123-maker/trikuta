"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useStore } from "./StoreProvider";
import { ProductDTO } from "@/types/store";
import { formatINR } from "@/lib/format";

interface SiteHeaderProps {
  announcementEnabled?: boolean;
  announcementText?: string;
}

export function SiteHeader({
  announcementEnabled = true,
  announcementText = "Complimentary shipping on orders above ₹999 • Use WELCOME150 for ₹150 off orders above ₹1,299",
}: SiteHeaderProps) {
  const router = useRouter();
  const { user, cartCount, wishlistIds, setIsCartOpen } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<ProductDTO[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!searchOpen || query.trim().length < 2) {
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(query.trim())}&limit=5`
        );
        const data = await res.json();
        setSearchResults(data.products || []);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchOpen(false);
    router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop All" },
    { href: "/shop?category=heirloom-grains", label: "Grains & Pulses" },
    { href: "/shop?category=raw-forest-honey", label: "Honey & Oils" },
    { href: "/about", label: "Our Story" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <>
      {announcementEnabled && announcementText && (
        <div className="bg-[#152B1F] text-[#FAF7F2] text-[11px] sm:text-xs tracking-[0.06em] py-2 px-4 text-center">
          <p className="max-w-7xl mx-auto truncate">{announcementText}</p>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#DFD5C7]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Mobile menu + Brand */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 sm:p-2 -ml-1 text-[#152B1F] hover:bg-[#F2EBE0] rounded-sm transition-colors shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link href="/" className="min-w-0 flex items-center">
              <BrandLogo compact />
            </Link>
          </div>

          {/* Center: Desktop Nav */}
          <nav
            className="hidden lg:flex items-center gap-7 shrink-0"
            aria-label="Main navigation"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-[13px] tracking-[0.06em] uppercase text-[#1C231F] hover:text-[#8C6239] transition-colors font-medium whitespace-nowrap"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-0.5 sm:gap-2.5 shrink-0">
            {user?.role === "admin" && (
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium tracking-wide bg-[#152B1F] text-[#FAF7F2] rounded-sm hover:bg-[#294D38] transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin
              </Link>
            )}

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="p-2 text-[#1C231F] hover:text-[#8C6239] hover:bg-[#F2EBE0] rounded-sm transition-colors"
              aria-label="Search products"
            >
              <Search className="w-5 h-5 stroke-[1.6]" />
            </button>

            <Link
              href={user ? "/account?tab=wishlist" : "/account"}
              className="relative p-2 text-[#1C231F] hover:text-[#8C6239] hover:bg-[#F2EBE0] rounded-sm transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5 stroke-[1.6]" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#8C6239] text-[#FAF7F2] text-[10px] font-semibold flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <Link
              href={user ? "/account" : "/login"}
              className="p-2 text-[#1C231F] hover:text-[#8C6239] hover:bg-[#F2EBE0] rounded-sm transition-colors flex items-center gap-1.5"
              aria-label="Account"
            >
              <User className="w-5 h-5 stroke-[1.6]" />
              {user && (
                <span className="hidden xl:inline text-xs font-medium max-w-[90px] truncate">
                  {user.name.split(" ")[0]}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-[#1C231F] hover:text-[#8C6239] hover:bg-[#F2EBE0] rounded-sm transition-colors"
              aria-label="Shopping cart"
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.6]" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#152B1F] text-[#FAF7F2] text-[10px] font-semibold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-[#FAF7F2] h-full flex flex-col justify-between p-6 shadow-2xl border-r border-[#DFD5C7]">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#DFD5C7]">
                <BrandLogo compact />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 text-[#1C231F]"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-base font-medium text-[#152B1F] hover:text-[#8C6239] py-1 border-b border-[#EFE8DC]"
                  >
                    {link.label}
                  </Link>
                ))}
                {user?.role === "admin" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-base font-semibold text-[#8C6239] py-1 border-b border-[#EFE8DC]"
                  >
                    Admin Dashboard
                  </Link>
                )}
              </nav>
            </div>

            <div className="pt-4 border-t border-[#DFD5C7] flex flex-col gap-3">
              <Link
                href={user ? "/account" : "/login"}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 px-4 text-center text-sm font-medium bg-[#152B1F] text-[#FAF7F2] rounded-sm"
              >
                {user ? `My Account (${user.name.split(" ")[0]})` : "Sign In / Register"}
              </Link>
              <Link
                href="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 px-4 text-center text-sm font-medium border border-[#152B1F] text-[#152B1F] rounded-sm"
              >
                View Cart ({cartCount})
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Search Overlay Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 px-4">
          <div className="w-full max-w-2xl bg-[#FAF7F2] border border-[#DFD5C7] rounded-sm shadow-2xl overflow-hidden">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-3 px-4 sm:px-6 py-4 border-b border-[#DFD5C7]"
            >
              <Search className="w-5 h-5 text-[#566159] shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => {
                  const val = e.target.value;
                  setQuery(val);
                  if (val.trim().length < 2) setSearchResults([]);
                }}
                placeholder="Search grains, rajma, raw honey, mustard oil, saffron..."
                className="w-full bg-transparent text-sm sm:text-base text-[#1C231F] placeholder:text-[#8A8F85] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="text-xs text-[#566159] hover:text-[#1C231F]"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 text-[#566159] hover:text-[#1C231F]"
                aria-label="Close search"
              >
                <X className="w-5 h-5" />
              </button>
            </form>

            <div className="p-4 sm:p-6 max-h-[60vh] overflow-y-auto">
              {query.trim().length < 2 ? (
                <div>
                  <p className="text-xs uppercase tracking-[0.1em] text-[#566159] mb-3">
                    Popular Searches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {["Basmati", "Rajma", "Honey", "Mustard Oil", "Saffron", "Ghee"].map(
                      (term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => setQuery(term)}
                          className="px-3 py-1.5 text-xs bg-[#F2EBE0] hover:bg-[#E6DCCF] text-[#152B1F] rounded-sm transition-colors"
                        >
                          {term}
                        </button>
                      )
                    )}
                  </div>
                </div>
              ) : searching ? (
                <p className="text-sm text-[#566159] py-4">Searching pantry...</p>
              ) : searchResults.length === 0 ? (
                <div className="py-6 text-center">
                  <p className="text-sm text-[#566159]">
                    No products found matching &ldquo;{query}&rdquo;.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setSearchOpen(false)}
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-[#152B1F] underline"
                  >
                    Browse all products <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-[#EFE8DC]">
                  {searchResults.map((p) => (
                    <Link
                      key={p._id}
                      href={`/products/${p.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-4 py-3 hover:bg-[#F2EBE0]/60 px-2 rounded-sm transition-colors"
                    >
                      <div className="relative w-14 h-14 shrink-0 bg-[#F2EBE0] rounded-sm overflow-hidden">
                        <Image
                          src={p.images[0] || "/images/cat-grains.webp"}
                          alt={p.name}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#152B1F] truncate">
                          {p.name}
                        </p>
                        <p className="text-xs text-[#566159] truncate">
                          {p.shortDescription}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-[#152B1F]">
                        {formatINR(p.price)}
                      </span>
                    </Link>
                  ))}
                  <div className="pt-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8C6239] hover:text-[#152B1F]"
                    >
                      View all results <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
