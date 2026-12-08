import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireUser } from "@/lib/auth";
import Product from "@/models/Product";

export async function GET() {
  try {
    const user = await requireUser();
    const products = await Product.find({
      _id: { $in: user.wishlist },
      isActive: true,
    })
      .populate("category", "name slug")
      .lean();
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const { productId } = await req.json();
    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return NextResponse.json(
        { error: "Invalid product ID." },
        { status: 400 }
      );
    }

    const exists = user.wishlist.some((id) => id.toString() === productId);
    if (exists) {
      user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
    } else {
      user.wishlist.push(new mongoose.Types.ObjectId(productId));
    }
    await user.save();

    return NextResponse.json({
      wishlisted: !exists,
      wishlist: user.wishlist.map((id) => id.toString()),
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { error: "Please log in to save to your wishlist." },
        { status: 401 }
      );
    }
    return NextResponse.json(
      { error: "Unable to update wishlist." },
      { status: 500 }
    );
  }
}
