import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/apiHelpers";
import Category from "@/models/Category";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const category = await Category.findByIdAndUpdate(id, body, { new: true });
    if (!category) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }
    return NextResponse.json({ category });
  } catch (err) {
    return handleApiError(err, "Unable to update category.");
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
    await Category.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, "Unable to delete category.");
  }
}
