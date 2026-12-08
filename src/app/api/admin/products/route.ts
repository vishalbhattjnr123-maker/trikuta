import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/apiHelpers";
import { slugify } from "@/lib/format";
import Product from "@/models/Product";

export async function GET() {
  try {
    await connectDB();
    await requireAdmin();
    const products = await Product.find()
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ products });
  } catch (err) {
    return handleApiError(err, "Unable to load products.");
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    await requireAdmin();
    const body = await req.json();

    const baseSlug = slugify(body.slug || body.name || "product");
    let slug = baseSlug;
    let counter = 1;
    while (await Product.exists({ slug })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const variants = Array.isArray(body.variants) && body.variants.length > 0
      ? body.variants
      : [
          {
            label: "500 g",
            weightGrams: 500,
            price: Number(body.price || 0),
            compareAtPrice: body.compareAtPrice
              ? Number(body.compareAtPrice)
              : undefined,
            stock: Number(body.stock ?? 25),
            sku: `TN-${Date.now().toString().slice(-6)}`,
          },
        ];

    const minPrice = Math.min(...variants.map((v: { price: number }) => Number(v.price)));
    const firstVariant = variants[0];

    const product = await Product.create({
      name: body.name,
      slug,
      category: body.category,
      shortDescription: body.shortDescription,
      description: body.description,
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? body.images
          : ["/images/cat-grains.webp"],
      variants,
      price: minPrice,
      compareAtPrice: firstVariant.compareAtPrice || undefined,
      ingredients: Array.isArray(body.ingredients) ? body.ingredients : [],
      specifications: Array.isArray(body.specifications)
        ? body.specifications
        : [],
      storageInstructions:
        body.storageInstructions ||
        "Store in a cool, dry place in an airtight container.",
      isBestSeller: Boolean(body.isBestSeller),
      isFeatured: Boolean(body.isFeatured),
      isActive: body.isActive !== false,
    });

    const populated = await product.populate("category", "name slug");
    return NextResponse.json({ product: populated }, { status: 201 });
  } catch (err) {
    return handleApiError(err, "Unable to create product.");
  }
}
