import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import ContactMessage from "@/models/ContactMessage";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  email: z.string().trim().email("Please enter a valid email."),
  phone: z.string().trim().optional().default(""),
  subject: z.string().trim().min(2, "Please enter a subject."),
  message: z.string().trim().min(5, "Please enter your message."),
});

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid form details." },
        { status: 400 }
      );
    }

    const saved = await ContactMessage.create(parsed.data);
    return NextResponse.json(
      {
        message: "Your inquiry has been received. We will respond shortly.",
        id: saved._id.toString(),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Contact POST error:", err);
    return NextResponse.json(
      { error: "Unable to send your message." },
      { status: 500 }
    );
  }
}
