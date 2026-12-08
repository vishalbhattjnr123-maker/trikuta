import { CategoryDTO, ProductDTO, SiteSettingsDTO } from "@/types/store";

export const FALLBACK_SETTINGS: SiteSettingsDTO = {
  announcementEnabled: true,
  announcementText:
    "Complimentary shipping on orders above ₹999 • Use WELCOME150 for ₹150 off orders above ₹1,299",
  heroTitle: "Nature's Goodness in Every Grain.",
  heroSubtitle:
    "Carefully cleaned grains, heirloom pulses, cold-pressed oils, and raw pantry staples—packed in small batches for thoughtful Indian kitchens.",
  heroImage: "/images/hero-trikuta.webp",
  heroPrimaryCtaText: "Shop Now",
  heroSecondaryCtaText: "Explore Products",
  storyTitle:
    "Rooted in patience, honest ingredients, and careful preparation.",
  storyBody:
    "Trikuta Naturals began with a clear commitment: bring unhurried, minimally processed everyday staples back to the household pantry. Every batch is cleaned, graded, and packed in small quantities with transparent labelling so you know exactly what reaches your table.",
  storyImage: "/images/story-harvest.webp",
  sourcingTitle: "Careful selection and small-batch packing.",
  sourcingBody:
    "Rather than rushing inventory through heavy industrial polishing, we focus on gentle cleaning, moisture-checked storage, and protective packaging that preserves natural aroma, texture, and everyday culinary quality.",
  sourcingImage: "/images/sourcing-stone-mill.webp",
  freeShippingThreshold: 999,
  standardShippingCharge: 79,
  codEnabled: true,
  businessEmail: "care@trikutanaturals.com",
  businessPhone: "+91 191 255 0148",
  whatsappNumber: "919858000148",
  businessAddress:
    "Trikuta Naturals, Residency Road, Jammu, Jammu & Kashmir 180001",
  instagramUrl: "https://instagram.com/trikutanaturals",
  facebookUrl: "https://facebook.com/trikutanaturals",
  testimonials: [
    {
      name: "Ananya Sharma",
      location: "Jammu",
      quote:
        "The Trikuta Natural Rajma cooks evenly into a rich, velvety gravy without losing its skin. It reminds me of the pantry staples we grew up with.",
      rating: 5,
      productTag: "Trikuta Natural Red Rajma",
      isActive: true,
    },
    {
      name: "Raghavendra Nair",
      location: "Bengaluru",
      quote:
        "Packaging arrived neatly sealed. The aroma of the Kashmiri Kahwa and aged basmati as soon as the pack opens is unmistakable.",
      rating: 5,
      productTag: "Kashmiri Kahwa",
      isActive: true,
    },
    {
      name: "Meera Kapoor",
      location: "New Delhi",
      quote:
        "You can taste the difference in cold-pressed mustard oil, Jammu Anardana, and raw forest honey—clean finish and dependable delivery.",
      rating: 5,
      productTag: "Jammu Special Anardana",
      isActive: true,
    },
  ],
  socialGallery: [
    {
      image: "/images/tn-rajma.webp",
      caption: "Trikuta Naturals Rajma — 500 g & 1 kg pantry packs.",
      link: "/products/heirloom-red-rajma",
    },
    {
      image: "/images/tn-kahwa.webp",
      caption: "Aromatic Kashmiri Kahwa steeped with saffron and cardamom.",
      link: "/products/kashmiri-kahwa",
    },
    {
      image: "/images/tn-anardana.webp",
      caption: "Jammu Special sun-dried Anardana packed in airtight jars.",
      link: "/products/jammu-special-anardana",
    },
    {
      image: "/images/tn-pink-salt.webp",
      caption: "Mineral-rich Himalayan Pink Salt for daily cooking.",
      link: "/products/himalayan-pink-salt",
    },
    {
      image: "/images/tn-pudina.webp",
      caption: "Crisp Green Pudina Powder for chutneys and raitas.",
      link: "/products/green-pudina-powder",
    },
    {
      image: "/images/tn-amchur.webp",
      caption: "Tangy Dry Mango Powder (Amchur) for everyday seasoning.",
      link: "/products/dry-mango-powder",
    },
  ],
};

export const FALLBACK_CATEGORIES: CategoryDTO[] = [
  {
    _id: "cat-grains",
    name: "Heirloom Grains",
    slug: "heirloom-grains",
    description:
      "Long-grain aromatic basmati and traditional whole grains, aged and gently cleaned.",
    image: "/images/cat-grains.webp",
    displayOrder: 1,
    isActive: true,
  },
  {
    _id: "cat-pulses",
    name: "Mountain Pulses",
    slug: "mountain-pulses",
    description:
      "Unpolished rajma and everyday dals selected for uniform cooking and creamy texture.",
    image: "/images/cat-pulses.webp",
    displayOrder: 2,
    isActive: true,
  },
  {
    _id: "cat-oils",
    name: "Cold-Pressed Oils",
    slug: "cold-pressed-oils",
    description:
      "Traditional wooden-pressed mustard and sesame oils bottled in dark glass.",
    image: "/images/cat-oils.webp",
    displayOrder: 3,
    isActive: true,
  },
  {
    _id: "cat-honey",
    name: "Raw Forest Honey",
    slug: "raw-forest-honey",
    description:
      "Unheated, coarsely strained honey jarred in small seasonal batches.",
    image: "/images/cat-honey.webp",
    displayOrder: 4,
    isActive: true,
  },
  {
    _id: "cat-spices",
    name: "Whole Spices",
    slug: "whole-spices",
    description:
      "Aromatic whole green cardamom, saffron threads, anardana, and kahwa blends.",
    image: "/images/cat-spices.webp",
    displayOrder: 5,
    isActive: true,
  },
  {
    _id: "cat-flours",
    name: "Ghee & Flours",
    slug: "ghee-and-flours",
    description:
      "Slow-simmered cultured ghee, pink rock salt, and stone-milled pantry essentials.",
    image: "/images/cat-flours.webp",
    displayOrder: 6,
    isActive: true,
  },
];

const catMap = Object.fromEntries(
  FALLBACK_CATEGORIES.map((c) => [c.slug, c])
);

export const FALLBACK_PRODUCTS: ProductDTO[] = [
  {
    _id: "prod-rajma",
    name: "Trikuta Natural Red Rajma",
    slug: "heirloom-red-rajma",
    category: catMap["mountain-pulses"],
    shortDescription:
      "Deep-crimson, thin-skinned heirloom kidney beans prized for rich, creamy slow-simmered gravies.",
    description:
      "Our Trikuta Natural Rajma is hand-sorted for uniform grain size and moisture balance. Known for a thin skin that softens evenly after soaking, it yields a naturally thick, comforting broth ideal alongside steamed basmati rice.",
    images: [
      "/images/tn-rajma.webp",
      "/images/prod-rajma-1.webp",
      "/images/prod-rajma-2.webp",
    ],
    variants: [
      {
        label: "500 g",
        weightGrams: 500,
        price: 185,
        compareAtPrice: 220,
        stock: 75,
        sku: "TN-RAJ-500",
      },
      {
        label: "1 kg",
        weightGrams: 1000,
        price: 345,
        compareAtPrice: 410,
        stock: 50,
        sku: "TN-RAJ-1KG",
      },
    ],
    price: 185,
    compareAtPrice: 220,
    ingredients: ["100% Unpolished Red Kidney Beans (Rajma)"],
    specifications: [
      { label: "Variety", value: "Small-to-Medium Crimson Rajma" },
      { label: "Polishing", value: "Unpolished, Zero Oil Coating" },
      { label: "Shelf Life", value: "12 Months" },
    ],
    storageInstructions:
      "Store in an airtight glass or steel jar in a cool, dry cupboard.",
    ratingAvg: 4.9,
    ratingCount: 2,
    isBestSeller: true,
    isFeatured: true,
    isActive: true,
  },
  {
    _id: "prod-anardana",
    name: "Jammu Special Anardana",
    slug: "jammu-special-anardana",
    category: catMap["whole-spices"],
    shortDescription:
      "Tangy sun-dried wild pomegranate seeds packed in sealed apothecary jars for chutneys and curries.",
    description:
      "Carefully cleaned and sun-dried whole anardana seeds bringing bright, natural tartness to North Indian dals, rajma, tandoori marinades, and mint chutneys.",
    images: ["/images/tn-anardana.webp", "/images/cat-spices.webp"],
    variants: [
      {
        label: "100 g Jar",
        weightGrams: 100,
        price: 175,
        compareAtPrice: 210,
        stock: 60,
        sku: "TN-ANA-100",
      },
    ],
    price: 175,
    compareAtPrice: 210,
    ingredients: ["100% Sun-Dried Pomegranate Seeds (Anardana)"],
    specifications: [
      { label: "Form", value: "Whole Dried Seeds" },
      { label: "Net Weight", value: "100 g" },
      { label: "Shelf Life", value: "12 Months" },
    ],
    storageInstructions:
      "Keep tightly sealed in a cool, dry place away from moisture.",
    ratingAvg: 4.9,
    ratingCount: 1,
    isBestSeller: true,
    isFeatured: true,
    isActive: true,
  },
  {
    _id: "prod-kahwa",
    name: "Kashmiri Kahwa",
    slug: "kashmiri-kahwa",
    category: catMap["whole-spices"],
    shortDescription:
      "Fragrant traditional kahwa blend with green tea leaves, green cardamom, cinnamon, and saffron notes.",
    description:
      "Inspired by classic Himalayan hospitality, our Kashmiri Kahwa brings together delicate green tea leaves with crushed cardamom pods, warming cinnamon bark, and saffron threads.",
    images: ["/images/tn-kahwa.webp", "/images/prod-saffron.webp"],
    variants: [
      {
        label: "200 g Box",
        weightGrams: 200,
        price: 340,
        compareAtPrice: 395,
        stock: 50,
        sku: "TN-KAH-200",
      },
    ],
    price: 340,
    compareAtPrice: 395,
    ingredients: [
      "Green Tea Leaves",
      "Green Cardamom",
      "Cinnamon",
      "Saffron Strands",
    ],
    specifications: [
      { label: "Net Weight", value: "200 g" },
      { label: "Shelf Life", value: "12 Months" },
    ],
    storageInstructions:
      "Store in an airtight container away from strong kitchen odours.",
    ratingAvg: 4.9,
    ratingCount: 1,
    isBestSeller: true,
    isFeatured: true,
    isActive: true,
  },
  {
    _id: "prod-salt",
    name: "Himalayan Pink Salt",
    slug: "himalayan-pink-salt",
    category: catMap["ghee-and-flours"],
    shortDescription:
      "Cleanly graded rose-tinted rock salt crystals and fine table salt for everyday cooking.",
    description:
      "Unbleached Himalayan Pink Salt packed cleanly for daily Indian cooking, finishing salads, and traditional fasting recipes.",
    images: ["/images/tn-pink-salt.webp"],
    variants: [
      {
        label: "1 kg Box",
        weightGrams: 1000,
        price: 120,
        compareAtPrice: 145,
        stock: 90,
        sku: "TN-SLT-1KG",
      },
    ],
    price: 120,
    compareAtPrice: 145,
    ingredients: ["100% Natural Pink Rock Salt (Sendha Namak)"],
    specifications: [{ label: "Net Weight", value: "1 kg" }],
    storageInstructions:
      "Transfer to a dry, moisture-proof jar and keep lid tightly closed.",
    ratingAvg: 4.8,
    ratingCount: 1,
    isBestSeller: true,
    isFeatured: true,
    isActive: true,
  },
  {
    _id: "prod-pudina",
    name: "Green Pudina Powder",
    slug: "green-pudina-powder",
    category: catMap["whole-spices"],
    shortDescription:
      "Shade-dried aromatic mint leaf powder for raitas, chaas, parathas, and street-style spice mixes.",
    description:
      "Fresh mint leaves gently dried and finely milled to lock in cool garden aroma and deep natural green colour.",
    images: ["/images/tn-pudina.webp"],
    variants: [
      {
        label: "250 g Jar",
        weightGrams: 250,
        price: 210,
        compareAtPrice: 250,
        stock: 45,
        sku: "TN-PUD-250",
      },
    ],
    price: 210,
    compareAtPrice: 250,
    ingredients: ["100% Dried Mint Leaves (Pudina)"],
    specifications: [{ label: "Net Weight", value: "250 g" }],
    storageInstructions: "Keep tightly sealed in a cool, dark cabinet.",
    ratingAvg: 4.8,
    ratingCount: 1,
    isBestSeller: true,
    isFeatured: true,
    isActive: true,
  },
  {
    _id: "prod-amchur",
    name: "Dry Mango Powder (Amchur)",
    slug: "dry-mango-powder",
    category: catMap["whole-spices"],
    shortDescription:
      "Crisp, tangy ground raw green mango powder for vegetable stir-fries, chaats, and chutneys.",
    description:
      "Finely milled from sun-dried unripe green mangoes to deliver clean, bright sourness without artificial citric acid or fillers.",
    images: ["/images/tn-amchur.webp"],
    variants: [
      {
        label: "250 g Jar",
        weightGrams: 250,
        price: 195,
        compareAtPrice: 235,
        stock: 55,
        sku: "TN-AMC-250",
      },
    ],
    price: 195,
    compareAtPrice: 235,
    ingredients: ["100% Dried Green Mango (Amchur)"],
    specifications: [{ label: "Net Weight", value: "250 g" }],
    storageInstructions:
      "Store in an airtight jar away from steam and humidity.",
    ratingAvg: 4.8,
    ratingCount: 1,
    isBestSeller: false,
    isFeatured: true,
    isActive: true,
  },
  {
    _id: "prod-basmati",
    name: "Aged Traditional Basmati Rice",
    slug: "aged-traditional-basmati-rice",
    category: catMap["heirloom-grains"],
    shortDescription:
      "Slender, naturally aged long-grain basmati with delicate floral aroma and fluffy elongation.",
    description:
      "Grown and harvested with patience, our Aged Traditional Basmati Rice is stored under controlled conditions to allow natural moisture maturation.",
    images: ["/images/cat-grains.webp", "/images/story-harvest.webp"],
    variants: [
      {
        label: "1 kg",
        weightGrams: 1000,
        price: 295,
        compareAtPrice: 340,
        stock: 60,
        sku: "TN-BAS-1KG",
      },
    ],
    price: 295,
    compareAtPrice: 340,
    ingredients: ["100% Aged Long-Grain Basmati Rice"],
    specifications: [{ label: "Grain Type", value: "Extra-Long Slender Basmati" }],
    storageInstructions:
      "Transfer to a clean, dry, airtight container after opening.",
    ratingAvg: 4.9,
    ratingCount: 2,
    isBestSeller: true,
    isFeatured: true,
    isActive: true,
  },
  {
    _id: "prod-honey",
    name: "Raw Multiflora Forest Honey",
    slug: "raw-multiflora-forest-honey",
    category: catMap["raw-forest-honey"],
    shortDescription:
      "Unheated, coarsely filtered golden amber honey jarred in small batches with natural floral depth.",
    description:
      "Packed gently without flash-heating or ultra-filtration, our Raw Multiflora Forest Honey retains its natural pollen grains and delicate floral aroma.",
    images: ["/images/cat-honey.webp", "/images/prod-honey-2.webp"],
    variants: [
      {
        label: "250 g Glass Jar",
        weightGrams: 250,
        price: 360,
        compareAtPrice: 420,
        stock: 45,
        sku: "TN-HON-250",
      },
    ],
    price: 360,
    compareAtPrice: 420,
    ingredients: ["100% Raw Unheated Multiflora Honey"],
    specifications: [{ label: "Processing", value: "Coarsely Strained, Unheated" }],
    storageInstructions: "Store tightly sealed at room temperature.",
    ratingAvg: 4.8,
    ratingCount: 1,
    isBestSeller: true,
    isFeatured: true,
    isActive: true,
  },
];
