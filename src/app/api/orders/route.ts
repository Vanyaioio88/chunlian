import { NextResponse } from "next/server";
import { createOrder, listOrders, type CreateOrderInput } from "@/lib/order-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const orders = await listOrders();
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<CreateOrderInput>;

    if (
      !body.config ||
      !body.spec ||
      !body.customerName?.trim() ||
      !body.contactInfo?.trim() ||
      !body.shippingAddress?.trim()
    ) {
      return NextResponse.json(
        { error: "请完整填写定制人姓名、联系方式和收货地址。" },
        { status: 400 }
      );
    }

    if (
      !body.config.upperLine?.trim() ||
      !body.config.lowerLine?.trim() ||
      !body.config.horizontalScroll?.trim()
    ) {
      return NextResponse.json(
        { error: "上联、下联和横批内容不能为空。" },
        { status: 400 }
      );
    }

    const order = await createOrder({
      config: body.config,
      spec: body.spec,
      customerName: body.customerName,
      contactInfo: body.contactInfo,
      shippingAddress: body.shippingAddress,
      notes: body.notes,
      previewDataUrl: body.previewDataUrl,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "提交定制订单失败，请稍后重试。" },
      { status: 500 }
    );
  }
}
