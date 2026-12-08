import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/apiHelpers";
import Product from "@/models/Product";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();

    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    if (body.name !== undefined) product.name = body.name;
    if (body.slug !== undefined && body.slug !== product.slug) {
      product.slug = body.slug;
    }
    if (body.category !== undefined) product.category = body.category;
    if (body.shortDescription !== undefined)
      product.shortDescription = body.shortDescription;
    if (body.description !== undefined) product.description = body.description;
    if (Array.isArray(body.images)) product.images = body.images;
    if (Array.isArray(body.variants) && body.variants.length > 0) {
      product.variants = body.variants;
      product.price = Math.min(
        ...body.variants.map((v: { price: number }) => Number(v.price))
      );
      product.compareAtPrice = body.variants[0]?.compareAtPrice || undefined;
    }
    if (Array.isArray(body.ingredients)) product.ingredients = body.ingredients;
    if (Array.isArray(body.specifications))
      product.specifications = body.specifications;
    if (body.storageInstructions !== undefined)
      product.storageInstructions = body.storageInstructions;
    if (body.isBestSeller !== undefined)
      product.isBestSeller = Boolean(body.isBestSeller);
    if (body.isFeatured !== undefined)
      product.isFeatured = Boolean(body.isFeatured);
    if (body.isActive !== undefined) product.isActive = Boolean(body.isActive);

    await product.save();
    const populated = await product.populate("category", "name slug");
    return NextResponse.json({ product: populated });
  } catch (err) {
    return handleApiError(err, "Unable to update product.");
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    await requireAdmin();
    const { id } = await context.params;
    await Product.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, "Unable to delete product.");
  }
}
