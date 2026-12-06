import { NextResponse } from "next/server";
import { deleteOrder, updateOrderStatus } from "@/lib/order-store";
import type { OrderStatus } from "@/types/chunlian";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES: OrderStatus[] = ["pending", "writing", "shipped"];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = (await request.json()) as { status?: OrderStatus };

  if (!body.status || !ALLOWED_STATUSES.includes(body.status)) {
    return NextResponse.json({ error: "无效的订单状态。" }, { status: 400 });
  }

  const order = await updateOrderStatus(id, body.status);
  if (!order) {
    return NextResponse.json({ error: "未找到该定制订单。" }, { status: 404 });
  }

  return NextResponse.json({ order });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const ok = await deleteOrder(id);
  if (!ok) {
    return NextResponse.json({ error: "未找到该定制订单。" }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
