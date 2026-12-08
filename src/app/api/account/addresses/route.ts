import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";

const addressSchema = z.object({
  label: z.string().trim().min(1).default("Home"),
  fullName: z.string().trim().min(2, "Full name is required."),
  phone: z.string().trim().min(8, "Phone number is required."),
  line1: z.string().trim().min(4, "Address line 1 is required."),
  line2: z.string().trim().optional().default(""),
  city: z.string().trim().min(2, "City is required."),
  state: z.string().trim().min(2, "State is required."),
  pincode: z.string().trim().min(4, "PIN code is required."),
  country: z.string().trim().default("India"),
  isDefault: z.boolean().optional().default(false),
});

export async function GET() {
  try {
    const user = await requireUser();
    return NextResponse.json({ addresses: user.addresses || [] });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const body = await req.json();
    const parsed = addressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid address." },
        { status: 400 }
      );
    }

    if (parsed.data.isDefault || user.addresses.length === 0) {
      user.addresses.forEach((a) => {
        a.isDefault = false;
      });
    }

    user.addresses.push({
      ...parsed.data,
      isDefault: parsed.data.isDefault || user.addresses.length === 0,
    });
    await user.save();

    return NextResponse.json(
      { addresses: user.addresses },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Please log in." }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Unable to save address." },
      { status: 500 }
    );
  }
}
