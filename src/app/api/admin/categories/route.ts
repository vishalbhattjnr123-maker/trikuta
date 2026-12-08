import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/apiHelpers";
import { slugify } from "@/lib/format";
import Category from "@/models/Category";

export async function GET() {
  try {
    await connectDB();
    await requireAdmin();
    const categories = await Category.find().sort({ displayOrder: 1 }).lean();
    return NextResponse.json({ categories });
  } catch (err) {
    return handleApiError(err, "Unable to fetch categories.");
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    await requireAdmin();
    const body = await req.json();
    const slug = slugify(body.slug || body.name);
    const cat = await Category.create({
      name: body.name,
      slug,
      description: body.description || "",
      image: body.image || "/images/cat-grains.webp",
      displayOrder: Number(body.displayOrder || 0),
      isActive: body.isActive !== false,
    });
    return NextResponse.json({ category: cat }, { status: 201 });
  } catch (err) {
    return handleApiError(err, "Unable to create category.");
  }
}
