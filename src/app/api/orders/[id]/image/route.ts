import { NextResponse } from "next/server";
import { readOrderImage } from "@/lib/order-store";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const buffer = await readOrderImage(id);
  if (!buffer) {
    return NextResponse.json({ error: "Image not found" }, { status: 404 });
  }
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
