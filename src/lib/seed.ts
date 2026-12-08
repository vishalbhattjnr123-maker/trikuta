import { connectDB } from "./db";
import User from "@/models/User";
import Category from "@/models/Category";
import Product from "@/models/Product";
import Review from "@/models/Review";
import Coupon from "@/models/Coupon";
import SiteSettings from "@/models/SiteSettings";
import { hashPassword } from "./auth";

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    await connectDB();

    // 1. Seed Admin User if none exists
    const adminEmail = (
      process.env.SEED_ADMIN_EMAIL || "admin@trikutanaturals.com"
    ).toLowerCase();
    const existingAdmin = await User.findOne({ role: "admin" });
    if (!existingAdmin) {
      const passwordHash = await hashPassword(
        process.env.SEED_ADMIN_PASSWORD || "TrikutaAdmin@2026!"
      );
      await User.create({
        name: "Trikuta Store Owner",
        email: adminEmail,
        phone: "+91 191 255 0148",
        passwordHash,
        role: "admin",
        addresses: [],
      });
    }

    // 2. Seed SiteSettings if missing
    const existingSettings = await SiteSettings.findOne({ key: "main" });
    if (!existingSettings) {
      await SiteSettings.create({
        key: "main",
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
              "The Bhaderwah-style red rajma cooks evenly into a rich, velvety gravy without losing its skin. It reminds me of the pantry staples we grew up with.",
            rating: 5,
            productTag: "Heirloom Red Rajma",
            isActive: true,
          },
          {
            name: "Raghavendra Nair",
            location: "Bengaluru",
            quote:
              "Packaging arrived neatly sealed in glass and heavy kraft pouches. The aroma of the aged basmati as soon as the jar opens is unmistakable.",
            rating: 5,
            productTag: "Aged Traditional Basmati Rice",
            isActive: true,
          },
          {
            name: "Meera Kapoor",
            location: "New Delhi",
            quote:
              "You can taste the difference in cold-pressed mustard oil and raw forest honey—clean finish, honest texture, and dependable delivery.",
            rating: 5,
            productTag: "Raw Multiflora Forest Honey",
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
      });
    }

    // 3. Seed Categories & Products if catalog is empty
    const categoryCount = await Category.countDocuments();
    if (categoryCount === 0) {
      const categories = await Category.insertMany([
        {
          name: "Heirloom Grains",
          slug: "heirloom-grains",
          description:
            "Long-grain aromatic basmati and traditional whole grains, aged and gently cleaned.",
          image: "/images/cat-grains.webp",
          displayOrder: 1,
          isActive: true,
        },
        {
          name: "Mountain Pulses",
          slug: "mountain-pulses",
          description:
            "Unpolished rajma and everyday dals selected for uniform cooking and creamy texture.",
          image: "/images/cat-pulses.webp",
          displayOrder: 2,
          isActive: true,
        },
        {
          name: "Cold-Pressed Oils",
          slug: "cold-pressed-oils",
          description:
            "Traditional wooden-pressed mustard and sesame oils bottled in dark glass.",
          image: "/images/cat-oils.webp",
          displayOrder: 3,
          isActive: true,
        },
        {
          name: "Raw Forest Honey",
          slug: "raw-forest-honey",
          description:
            "Unheated, coarsely strained honey jarred in small seasonal batches.",
          image: "/images/cat-honey.webp",
          displayOrder: 4,
          isActive: true,
        },
        {
          name: "Whole Spices",
          slug: "whole-spices",
          description:
            "Aromatic whole green cardamom, saffron threads, and sun-dried turmeric.",
          image: "/images/cat-spices.webp",
          displayOrder: 5,
          isActive: true,
        },
        {
          name: "Ghee & Flours",
          slug: "ghee-and-flours",
          description:
            "Slow-simmered cultured ghee and stone-milled whole wheat pantry essentials.",
          image: "/images/cat-flours.webp",
          displayOrder: 6,
          isActive: true,
        },
      ]);

      const catBySlug = new Map(categories.map((c) => [c.slug, c._id]));

      const seededProducts = await Product.insertMany([
        {
          name: "Aged Traditional Basmati Rice",
          slug: "aged-traditional-basmati-rice",
          category: catBySlug.get("heirloom-grains")!,
          shortDescription:
            "Slender, naturally aged long-grain basmati with delicate floral aroma and fluffy elongation.",
          description:
            "Grown and harvested with patience, our Aged Traditional Basmati Rice is stored under controlled conditions to allow natural moisture maturation. Each slender grain cooks light, separate, and fragrant—suited for everyday steamed rice, pulao, and celebratory biryanis.",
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
            {
              label: "2 kg",
              weightGrams: 2000,
              price: 560,
              compareAtPrice: 650,
              stock: 40,
              sku: "TN-BAS-2KG",
            },
            {
              label: "5 kg",
              weightGrams: 5000,
              price: 1320,
              compareAtPrice: 1550,
              stock: 25,
              sku: "TN-BAS-5KG",
            },
          ],
          price: 295,
          compareAtPrice: 340,
          ingredients: ["100% Aged Long-Grain Basmati Rice"],
          specifications: [
            { label: "Grain Type", value: "Extra-Long Slender Basmati" },
            { label: "Processing", value: "Cleaned & Graded, Unbleached" },
            { label: "Shelf Life", value: "12 Months from Packing" },
            { label: "Packaged In", value: "Food-Grade Resealable Pouch" },
          ],
          storageInstructions:
            "Transfer to a clean, dry, airtight container after opening. Keep away from moisture and strong odours.",
          ratingAvg: 4.9,
          ratingCount: 2,
          isBestSeller: true,
          isFeatured: true,
          isActive: true,
        },
        {
          name: "Trikuta Natural Red Rajma",
          slug: "heirloom-red-rajma",
          category: catBySlug.get("mountain-pulses")!,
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
            {
              label: "2 kg",
              weightGrams: 2000,
              price: 660,
              compareAtPrice: 780,
              stock: 30,
              sku: "TN-RAJ-2KG",
            },
          ],
          price: 185,
          compareAtPrice: 220,
          ingredients: ["100% Unpolished Red Kidney Beans (Rajma)"],
          specifications: [
            { label: "Variety", value: "Small-to-Medium Crimson Rajma" },
            { label: "Polishing", value: "Unpolished, Zero Oil Coating" },
            { label: "Soaking Time", value: "6–8 Hours Recommended" },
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
          name: "Jammu Special Anardana",
          slug: "jammu-special-anardana",
          category: catBySlug.get("whole-spices")!,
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
            {
              label: "250 g Jar",
              weightGrams: 250,
              price: 390,
              compareAtPrice: 450,
              stock: 35,
              sku: "TN-ANA-250",
            },
          ],
          price: 175,
          compareAtPrice: 210,
          ingredients: ["100% Sun-Dried Pomegranate Seeds (Anardana)"],
          specifications: [
            { label: "Form", value: "Whole Dried Seeds" },
            { label: "Net Weight", value: "100 g" },
            { label: "Packaging", value: "Sealed Food-Grade Jar" },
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
          name: "Kashmiri Kahwa",
          slug: "kashmiri-kahwa",
          category: catBySlug.get("whole-spices")!,
          shortDescription:
            "Fragrant traditional kahwa blend with green tea leaves, green cardamom, cinnamon, and saffron notes.",
          description:
            "Inspired by classic Himalayan hospitality, our Kashmiri Kahwa brings together delicate green tea leaves with crushed cardamom pods, warming cinnamon bark, and saffron threads for a soothing golden infusion.",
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
            { label: "Serving", value: "Steep 1 tsp per cup in hot water" },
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
          name: "Himalayan Pink Salt",
          slug: "himalayan-pink-salt",
          category: catBySlug.get("ghee-and-flours")!,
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
          specifications: [
            { label: "Net Weight", value: "1 kg" },
            { label: "Additives", value: "No Anti-Caking Agents" },
            { label: "Shelf Life", value: "24 Months" },
          ],
          storageInstructions:
            "Transfer to a dry, moisture-proof jar and keep lid tightly closed.",
          ratingAvg: 4.8,
          ratingCount: 1,
          isBestSeller: true,
          isFeatured: true,
          isActive: true,
        },
        {
          name: "Green Pudina Powder",
          slug: "green-pudina-powder",
          category: catBySlug.get("whole-spices")!,
          shortDescription:
            "Shade-dried aromatic mint leaf powder for raitas, chaas, parathas, and street-style spice mixes.",
          description:
            "Fresh mint leaves gently dried and finely milled to lock in cool garden aroma and deep natural green colour—ready whenever fresh mint is out of season.",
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
          specifications: [
            { label: "Net Weight", value: "250 g" },
            { label: "Additives", value: "Zero Artificial Colour" },
            { label: "Shelf Life", value: "12 Months" },
          ],
          storageInstructions:
            "Keep tightly sealed in a cool, dark cabinet.",
          ratingAvg: 4.8,
          ratingCount: 1,
          isBestSeller: true,
          isFeatured: true,
          isActive: true,
        },
        {
          name: "Dry Mango Powder (Amchur)",
          slug: "dry-mango-powder",
          category: catBySlug.get("whole-spices")!,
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
          specifications: [
            { label: "Net Weight", value: "250 g" },
            { label: "Form", value: "Fine Aromatic Powder" },
            { label: "Shelf Life", value: "12 Months" },
          ],
          storageInstructions:
            "Store in an airtight jar away from steam and humidity.",
          ratingAvg: 4.8,
          ratingCount: 1,
          isBestSeller: false,
          isFeatured: true,
          isActive: true,
        },
        {
          name: "Raw Multiflora Forest Honey",
          slug: "raw-multiflora-forest-honey",
          category: catBySlug.get("raw-forest-honey")!,
          shortDescription:
            "Unheated, coarsely filtered golden amber honey jarred in small batches with natural floral depth.",
          description:
            "Packed gently without flash-heating or ultra-filtration, our Raw Multiflora Forest Honey retains its natural pollen grains, delicate floral aroma, and rich amber texture. Natural crystallisation over time is normal and reversible by placing the closed jar in warm water.",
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
            {
              label: "500 g Glass Jar",
              weightGrams: 500,
              price: 680,
              compareAtPrice: 790,
              stock: 35,
              sku: "TN-HON-500",
            },
            {
              label: "1 kg Glass Jar",
              weightGrams: 1000,
              price: 1290,
              compareAtPrice: 1480,
              stock: 20,
              sku: "TN-HON-1KG",
            },
          ],
          price: 360,
          compareAtPrice: 420,
          ingredients: ["100% Raw Unheated Multiflora Honey"],
          specifications: [
            { label: "Processing", value: "Coarsely Strained, Unheated" },
            { label: "Added Sugar", value: "None" },
            { label: "Container", value: "Reusable Clear Glass Jar" },
            { label: "Shelf Life", value: "18 Months" },
          ],
          storageInstructions:
            "Store tightly sealed at room temperature. Do not refrigerate. Use a clean, dry spoon.",
          ratingAvg: 4.8,
          ratingCount: 1,
          isBestSeller: true,
          isFeatured: true,
          isActive: true,
        },
        {
          name: "Cold-Pressed Black Mustard Oil",
          slug: "cold-pressed-black-mustard-oil",
          category: catBySlug.get("cold-pressed-oils")!,
          shortDescription:
            "Traditional wooden-pressed kachi ghani mustard oil with vibrant pungency and golden hue.",
          description:
            "Extracted slowly at low temperatures in small batches from selected black mustard seeds, this unrefined cooking oil preserves its signature sharp aroma and rich natural character—ideal for North Indian tadka, pickles, and everyday sauteing.",
          images: ["/images/cat-oils.webp", "/images/prod-sesame-oil.webp"],
          variants: [
            {
              label: "500 ml Glass Bottle",
              weightGrams: 500,
              price: 265,
              compareAtPrice: 310,
              stock: 50,
              sku: "TN-MUS-500",
            },
            {
              label: "1 Litre Glass Bottle",
              weightGrams: 1000,
              price: 490,
              compareAtPrice: 560,
              stock: 40,
              sku: "TN-MUS-1L",
            },
          ],
          price: 265,
          compareAtPrice: 310,
          ingredients: ["100% Cold-Pressed Black Mustard Seeds"],
          specifications: [
            { label: "Extraction", value: "Wooden Ghani Cold-Pressed" },
            { label: "Refining", value: "Unrefined, Single-Filtered" },
            { label: "Packaging", value: "UV-Protective Bottle" },
            { label: "Shelf Life", value: "9 Months" },
          ],
          storageInstructions:
            "Keep tightly capped away from direct sunlight and stovetop heat.",
          ratingAvg: 4.8,
          ratingCount: 1,
          isBestSeller: true,
          isFeatured: true,
          isActive: true,
        },
        {
          name: "Unpolished Green Moong Whole",
          slug: "unpolished-green-moong",
          category: catBySlug.get("mountain-pulses")!,
          shortDescription:
            "Whole green gram lentils, gently cleaned and left unpolished for wholesome everyday cooking.",
          description:
            "Our Unpolished Green Moong retains its natural matte olive coat and earthy sweetness. Versatile across sprouting, comforting khichdi, soups, and slow-cooked dals.",
          images: ["/images/prod-moong.webp", "/images/cat-pulses.webp"],
          variants: [
            {
              label: "500 g",
              weightGrams: 500,
              price: 135,
              compareAtPrice: 160,
              stock: 80,
              sku: "TN-MNG-500",
            },
            {
              label: "1 kg",
              weightGrams: 1000,
              price: 255,
              compareAtPrice: 295,
              stock: 55,
              sku: "TN-MNG-1KG",
            },
          ],
          price: 135,
          compareAtPrice: 160,
          ingredients: ["100% Whole Green Gram (Moong)"],
          specifications: [
            { label: "Polishing", value: "Unpolished" },
            { label: "Preparation", value: "Sorted & Machine-Cleaned" },
            { label: "Shelf Life", value: "12 Months" },
          ],
          storageInstructions:
            "Store in an airtight container in a cool, dry place.",
          ratingAvg: 4.7,
          ratingCount: 1,
          isBestSeller: false,
          isFeatured: true,
          isActive: true,
        },
        {
          name: "Whole Green Cardamom Pods",
          slug: "whole-green-cardamom-pods",
          category: catBySlug.get("whole-spices")!,
          shortDescription:
            "Bold, aromatic 8mm green cardamom pods filled with dark oil-rich seeds.",
          description:
            "Hand-graded whole green cardamom pods selected for vibrant green colour and intense sweet-resinous fragrance. Crush lightly just before steeping masala chai, desserts, or biryanis.",
          images: [
            "/images/cat-spices.webp",
            "/images/prod-cardamom-2.webp",
          ],
          variants: [
            {
              label: "50 g Glass Jar",
              weightGrams: 50,
              price: 240,
              compareAtPrice: 280,
              stock: 45,
              sku: "TN-CRD-50",
            },
            {
              label: "100 g Glass Jar",
              weightGrams: 100,
              price: 450,
              compareAtPrice: 520,
              stock: 30,
              sku: "TN-CRD-100",
            },
          ],
          price: 240,
          compareAtPrice: 280,
          ingredients: ["100% Whole Green Cardamom Pods"],
          specifications: [
            { label: "Grade", value: "Bold 8mm Pods" },
            { label: "Form", value: "Whole Unsplit Pods" },
            { label: "Shelf Life", value: "12 Months" },
          ],
          storageInstructions:
            "Keep tightly sealed in a dark cabinet to preserve volatile essential oils.",
          ratingAvg: 4.9,
          ratingCount: 1,
          isBestSeller: true,
          isFeatured: false,
          isActive: true,
        },
        {
          name: "Hand-Selected Crimson Saffron Threads",
          slug: "crimson-saffron-threads",
          category: catBySlug.get("whole-spices")!,
          shortDescription:
            "Deep crimson Grade-A saffron stigmas packed in airtight glass vials for desserts and kahwa.",
          description:
            "Pure all-red saffron threads carefully packed in small airtight glass vials to protect delicate aroma, colour, and flavour. Steep 3–4 strands in warm milk or water for 15 minutes before adding to dishes.",
          images: ["/images/prod-saffron.webp", "/images/cat-spices.webp"],
          variants: [
            {
              label: "1 g Glass Vial",
              weightGrams: 1,
              price: 495,
              compareAtPrice: 580,
              stock: 40,
              sku: "TN-SAF-1G",
            },
            {
              label: "2 g Glass Vial",
              weightGrams: 2,
              price: 940,
              compareAtPrice: 1100,
              stock: 25,
              sku: "TN-SAF-2G",
            },
          ],
          price: 495,
          compareAtPrice: 580,
          ingredients: ["100% Whole Saffron Stigmas (Crocus sativus)"],
          specifications: [
            { label: "Cut", value: "All-Red Stigmas" },
            { label: "Additives", value: "No Artificial Colour or Preservatives" },
            { label: "Shelf Life", value: "24 Months" },
          ],
          storageInstructions:
            "Store in the sealed glass vial in a cool, dark place away from heat and humidity.",
          ratingAvg: 5.0,
          ratingCount: 1,
          isBestSeller: false,
          isFeatured: true,
          isActive: true,
        },
        {
          name: "Stone-Milled Whole Wheat Chakki Atta",
          slug: "stone-milled-whole-wheat-atta",
          category: catBySlug.get("ghee-and-flours")!,
          shortDescription:
            "Slow stone-ground whole wheat flour milled in small batches for soft, fragrant rotis.",
          description:
            "Milled slowly on cool-running stone chakkis so the natural wheat germ and bran remain intact without heat scorching. Produces supple dough and soft rotis that stay tender for hours.",
          images: [
            "/images/sourcing-stone-mill.webp",
            "/images/story-harvest.webp",
          ],
          variants: [
            {
              label: "2 kg",
              weightGrams: 2000,
              price: 195,
              compareAtPrice: 230,
              stock: 70,
              sku: "TN-ATT-2KG",
            },
            {
              label: "5 kg",
              weightGrams: 5000,
              price: 460,
              compareAtPrice: 530,
              stock: 45,
              sku: "TN-ATT-5KG",
            },
          ],
          price: 195,
          compareAtPrice: 230,
          ingredients: ["100% Whole Wheat Grain"],
          specifications: [
            { label: "Milling", value: "Slow Stone-Ground Chakki" },
            { label: "Bleaching", value: "Unbleached, No Maida Added" },
            { label: "Shelf Life", value: "4 Months (Freshly Milled)" },
          ],
          storageInstructions:
            "Store in an airtight stainless steel or food-grade container in a dry, cool spot.",
          ratingAvg: 4.8,
          ratingCount: 1,
          isBestSeller: false,
          isFeatured: false,
          isActive: true,
        },
        {
          name: "Small-Batch Cultured Desi Ghee",
          slug: "small-batch-cultured-desi-ghee",
          category: catBySlug.get("ghee-and-flours")!,
          shortDescription:
            "Rich, golden-grainy clarified butter simmered slowly from cultured curd butter.",
          description:
            "Prepared in small batches by slowly clarifying cultured butter over a gentle flame until nutty and golden. Features a classic grainy danedar texture and warm aroma for drizzling over rotis, khichdi, and dals.",
          images: ["/images/cat-flours.webp", "/images/prod-ghee-2.webp"],
          variants: [
            {
              label: "250 ml Glass Jar",
              weightGrams: 250,
              price: 480,
              compareAtPrice: 540,
              stock: 35,
              sku: "TN-GHE-250",
            },
            {
              label: "500 ml Glass Jar",
              weightGrams: 500,
              price: 920,
              compareAtPrice: 1050,
              stock: 28,
              sku: "TN-GHE-500",
            },
          ],
          price: 480,
          compareAtPrice: 540,
          ingredients: ["100% Milk Fat (Cultured Clarified Butter)"],
          specifications: [
            { label: "Texture", value: "Danedar (Granular)" },
            { label: "Container", value: "Sealed Glass Jar" },
            { label: "Shelf Life", value: "9 Months" },
          ],
          storageInstructions:
            "Keep sealed in a cool kitchen cabinet; always use a clean, dry spoon.",
          ratingAvg: 4.9,
          ratingCount: 1,
          isBestSeller: true,
          isFeatured: true,
          isActive: true,
        },
        {
          name: "Sun-Dried Ground Turmeric",
          slug: "sun-dried-ground-turmeric",
          category: catBySlug.get("whole-spices")!,
          shortDescription:
            "Vibrant golden turmeric milled from whole sun-dried rhizomes with earthy warmth.",
          description:
            "Ground in cool small batches from whole dried turmeric fingers with zero added colour, starch, or anti-caking agents. Brings deep colour and clean, warm earthiness to daily cooking.",
          images: ["/images/prod-turmeric.webp", "/images/cat-spices.webp"],
          variants: [
            {
              label: "200 g Glass Jar",
              weightGrams: 200,
              price: 165,
              compareAtPrice: 195,
              stock: 60,
              sku: "TN-TUR-200",
            },
            {
              label: "500 g Pouch",
              weightGrams: 500,
              price: 380,
              compareAtPrice: 440,
              stock: 40,
              sku: "TN-TUR-500",
            },
          ],
          price: 165,
          compareAtPrice: 195,
          ingredients: ["100% Ground Dried Turmeric Rhizome"],
          specifications: [
            { label: "Form", value: "Fine Stone-Milled Powder" },
            { label: "Additives", value: "Zero Artificial Colour or Fillers" },
            { label: "Shelf Life", value: "12 Months" },
          ],
          storageInstructions:
            "Store in an airtight container away from moisture and direct sunlight.",
          ratingAvg: 4.8,
          ratingCount: 1,
          isBestSeller: false,
          isFeatured: false,
          isActive: true,
        },
      ]);

      // Seed initial reviews for realism
      const prodBySlug = new Map(seededProducts.map((p) => [p.slug, p._id]));
      await Review.insertMany([
        {
          product: prodBySlug.get("aged-traditional-basmati-rice")!,
          authorName: "Raghavendra Nair",
          rating: 5,
          title: "Clean grains, unmistakable aroma",
          comment:
            "Every grain elongates beautifully without breaking or turning mushy. We now keep the 5 kg pack stocked regularly.",
          isVerifiedPurchase: true,
          isApproved: true,
        },
        {
          product: prodBySlug.get("aged-traditional-basmati-rice")!,
          authorName: "Kavita Mahajan",
          rating: 5,
          title: "Feels like heirloom pantry rice",
          comment:
            "Zero dust, very clean packing, and cooks light and fluffy for pulao.",
          isVerifiedPurchase: true,
          isApproved: true,
        },
        {
          product: prodBySlug.get("heirloom-red-rajma")!,
          authorName: "Ananya Sharma",
          rating: 5,
          title: "Rich velvety gravy every time",
          comment:
            "Soaks evenly overnight and cooks down into a thick, creamy rajma chawal without skins separating.",
          isVerifiedPurchase: true,
          isApproved: true,
        },
        {
          product: prodBySlug.get("heirloom-red-rajma")!,
          authorName: "Vikramjit Singh",
          rating: 5,
          title: "Authentic taste and clean sorting",
          comment:
            "Very consistent batch quality—no grit, cooks fast after soaking.",
          isVerifiedPurchase: true,
          isApproved: true,
        },
        {
          product: prodBySlug.get("raw-multiflora-forest-honey")!,
          authorName: "Meera Kapoor",
          rating: 5,
          title: "Balanced floral sweetness",
          comment:
            "Thick texture and clean aftertaste—nothing like overly watery commercial honey.",
          isVerifiedPurchase: true,
          isApproved: true,
        },
      ]);
    }

    // 4. Seed Coupons if empty
    const couponCount = await Coupon.countDocuments();
    if (couponCount === 0) {
      await Coupon.insertMany([
        {
          code: "TRIKUTA10",
          description: "10% off your pantry order (up to ₹250)",
          discountType: "percentage",
          discountValue: 10,
          minOrderAmount: 500,
          maxDiscountAmount: 250,
          isActive: true,
        },
        {
          code: "WELCOME150",
          description: "Flat ₹150 off on orders above ₹1,299",
          discountType: "fixed",
          discountValue: 150,
          minOrderAmount: 1299,
          isActive: true,
        },
      ]);
    }
  })();

  try {
    await seedPromise;
  } catch (err) {
    seedPromise = null;
    throw err;
  }
}
