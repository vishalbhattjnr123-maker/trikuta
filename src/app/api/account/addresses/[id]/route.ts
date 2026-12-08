import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    user.addresses = user.addresses.filter((a) => a._id?.toString() !== id);
    if (user.addresses.length > 0 && !user.addresses.some((a) => a.isDefault)) {
      user.addresses[0].isDefault = true;
    }
    await user.save();
    return NextResponse.json({ addresses: user.addresses });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Unable to delete address." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const body = await req.json();

    const target = user.addresses.find((a) => a._id?.toString() === id);
    if (!target) {
      return NextResponse.json({ error: "Address not found." }, { status: 404 });
    }

    if (body.isDefault) {
      user.addresses.forEach((a) => {
        a.isDefault = false;
      });
      target.isDefault = true;
    }
    if (body.label) target.label = body.label;
    if (body.fullName) target.fullName = body.fullName;
    if (body.phone) target.phone = body.phone;
    if (body.line1) target.line1 = body.line1;
    if (body.line2 !== undefined) target.line2 = body.line2;
    if (body.city) target.city = body.city;
    if (body.state) target.state = body.state;
    if (body.pincode) target.pincode = body.pincode;

    await user.save();
    return NextResponse.json({ addresses: user.addresses });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Unable to update address." },
      { status: 500 }
    );
  }
}
