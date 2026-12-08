import type { Metadata } from "next";
import "@fontsource/playfair-display/400.css";
import "@fontsource/playfair-display/500.css";
import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/dm-sans/700.css";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Trikuta Naturals — Nature's Goodness in Every Grain",
    template: "%s | Trikuta Naturals",
  },
  description:
    "Trikuta Naturals offers small-batch cleaned heirloom grains, mountain pulses, cold-pressed oils, raw forest honey, and whole spices for everyday Indian kitchens.",
  keywords: [
    "Trikuta Naturals",
    "natural pantry staples",
    "heirloom basmati rice",
    "red rajma",
    "Kashmiri kahwa",
    "Jammu anardana",
    "raw forest honey",
    "cold pressed mustard oil",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Trikuta Naturals",
    title: "Trikuta Naturals — Nature's Goodness in Every Grain",
    description:
      "Small-batch cleaned grains, pulses, raw honey, cold-pressed oils, and whole spices.",
    images: [{ url: "/images/hero-trikuta.webp", width: 1600, height: 1000 }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Trikuta Naturals",
    url: siteUrl,
    slogan: "Nature's Goodness in Every Grain.",
    email: "care@trikutanaturals.com",
    telephone: "+91-191-255-0148",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Residency Road",
      addressLocality: "Jammu",
      addressRegion: "Jammu & Kashmir",
      postalCode: "180001",
      addressCountry: "IN",
    },
  };

  return (
    <html lang="en" data-scroll-behavior="smooth" className="h-full">
      <body className="min-h-full flex flex-col antialiased selection:bg-[#152B1F] selection:text-[#FAF7F2]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
