import { NextResponse } from "next/server";

export function handleApiError(err: unknown, fallbackMessage = "Request failed.") {
  if (err instanceof Error) {
    if (err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    if (err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }
    return NextResponse.json({ error: err.message || fallbackMessage }, { status: 400 });
  }
  return NextResponse.json({ error: fallbackMessage }, { status: 500 });
}
