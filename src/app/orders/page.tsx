"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Download,
  Loader2,
  Package,
  PlusCircle,
  Trash2,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import {
  CRAFT_OPTIONS,
  FONT_STYLE_OPTIONS,
  INK_COLOR_OPTIONS,
  MATERIAL_OPTIONS,
  PAPER_STYLE_OPTIONS,
  SIZE_OPTIONS,
} from "@/data/couplets";
import type { CoupletOrder, OrderStatus } from "@/types/chunlian";

const STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: "待确认排期",
    badgeClass: "bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]",
  },
  writing: {
    label: "墨宝制作中",
    badgeClass: "bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]",
  },
  shipped: {
    label: "已寄出完成",
    badgeClass: "bg-[#D1FAE5] text-[#065F46] border-[#6EE7B7]",
  },
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<CoupletOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/orders", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { orders?: CoupletOrder[] }) => {
        if (active) {
          setOrders(Array.isArray(data.orders) ? data.orders : []);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleStatusChange = async (id: string, status: OrderStatus) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const data = (await res.json()) as { order: CoupletOrder };
        setOrders((prev) => prev.map((o) => (o.id === id ? data.order : o)));
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/orders/${id}`, { method: "DELETE" });
      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o.id !== id));
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCopyOrder = async (order: CoupletOrder) => {
    const fontName =
      FONT_STYLE_OPTIONS.find((f) => f.id === order.config.fontStyle)?.name ??
      "";
    const paperName =
      PAPER_STYLE_OPTIONS.find((p) => p.id === order.config.paperStyle)?.name ??
      "";
    const craftName =
      CRAFT_OPTIONS.find((c) => c.id === order.spec.craftType)?.name ?? "";
    const sizeName =
      SIZE_OPTIONS.find((s) => s.id === order.spec.sizeSpec)?.name ?? "";

    const text = [
      `【麦芽糖对联工作室定制单 ${order.id}】`,
      `上联：${order.config.upperLine}`,
      `下联：${order.config.lowerLine}`,
      `横批：${order.config.horizontalScroll}`,
      `书体纸张：${fontName} / ${paperName}`,
      `工艺规格：${craftName} · ${sizeName} × ${order.spec.quantity}副`,
      `金额：¥${order.totalPrice}`,
      `收件人：${order.customerName} (${order.contactInfo})`,
      `地址：${order.shippingAddress}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(order.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar orderCount={orders.length} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-[#1F1A17]">
              春联定制订单记录
            </h2>
            <p className="mt-1 text-xs text-[#6E6259]">
              所有订单均附带实时生成的春联参考大图与书体、纸张、尺寸参数，方便核对并安排书写或微喷制作。
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#B31B1B] px-4 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-[#991515]"
          >
            <PlusCircle className="h-4 w-4" />
            <span>去创作一副新春联</span>
          </Link>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E2D4BF] bg-[#FCF9F3] py-20 text-sm text-[#6E6259]">
            <Loader2 className="mb-3 h-6 w-6 animate-spin text-[#B31B1B]" />
            <span>正在加载定制订单...</span>
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8C7AE] bg-[#FCF9F3] px-6 py-20 text-center">
            <Package className="h-12 w-12 text-[#B89D7A]" />
            <h3 className="mt-3 text-base font-semibold text-[#1F1A17]">
              还没有春联定制订单
            </h3>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-[#7D6E62]">
              前往「春联工坊」挑选或输入您喜欢的对联内容，选择隶书或楷书样式后点击「以此联定制下单」即可生成订单。
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#B31B1B] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#991515]"
            >
              返回春联工坊
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const fontName =
                FONT_STYLE_OPTIONS.find((f) => f.id === order.config.fontStyle)
                  ?.name ?? "曹全碑隶书";
              const paperName =
                PAPER_STYLE_OPTIONS.find(
                  (p) => p.id === order.config.paperStyle
                )?.name ?? "洒金红";
              const inkName =
                INK_COLOR_OPTIONS.find((i) => i.id === order.config.inkColor)
                  ?.name ?? "浓墨";
              const craftName =
                CRAFT_OPTIONS.find((c) => c.id === order.spec.craftType)
                  ?.name ?? "";
              const sizeObj = SIZE_OPTIONS.find(
                (s) => s.id === order.spec.sizeSpec
              );
              const materialName =
                MATERIAL_OPTIONS.find(
                  (m) => m.id === order.spec.paperMaterial
                )?.name ?? "";
              const statusMeta = STATUS_META[order.status];

              return (
                <article
                  key={order.id}
                  className="rounded-2xl border border-[#E2D4BF] bg-[#FCF9F3] p-4 shadow-xs sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE5D5] pb-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-sm font-semibold text-[#1F1A17]">
                        {order.id}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                      <span className="text-xs text-[#8A796B]">
                        {new Date(order.createdAt).toLocaleString("zh-CN")}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={order.status}
                        disabled={updatingId === order.id}
                        onChange={(e) =>
                          handleStatusChange(
                            order.id,
                            e.target.value as OrderStatus
                          )
                        }
                        aria-label="更新订单状态"
                        className="rounded-lg border border-[#DECDB6] bg-white px-2.5 py-1 text-xs text-[#3C312B] outline-none focus:border-[#B31B1B]"
                      >
                        <option value="pending">待确认排期</option>
                        <option value="writing">墨宝制作中</option>
                        <option value="shipped">已寄出完成</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => handleCopyOrder(order)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#DECDB6] bg-white px-2.5 py-1 text-xs text-[#4A3828] hover:bg-[#F5EDE0]"
                      >
                        {copiedId === order.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#2E7D4F]" />
                            <span>已复制</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>复制清单</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={updatingId === order.id}
                        onClick={() => handleDelete(order.id)}
                        title="删除订单"
                        className="rounded-lg border border-transparent p-1.5 text-[#8E7B6D] hover:border-[#F5C6C6] hover:bg-[#FEF2F2] hover:text-[#B31B1B]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-[170px_1fr]">
                    {/* Saved Couplet Preview Thumbnail */}
                    <div className="flex flex-col items-center gap-2">
                      {order.imageUrl ? (
                        <>
                          <img
                            src={order.imageUrl}
                            alt={`${order.config.horizontalScroll} 春联效果图`}
                            className="max-h-56 w-auto rounded-xl border border-[#DFD0BA] bg-white object-contain shadow-xs"
                          />
                          <a
                            href={order.imageUrl}
                            download={`春联-${order.id}.png`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#B31B1B] hover:underline"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>下载参考原图</span>
                          </a>
                        </>
                      ) : (
                        <div className="flex h-40 w-full items-center justify-center rounded-xl border border-dashed border-[#DFD0BA] bg-white text-xs text-[#8A796B]">
                          无预览图
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex flex-col justify-between gap-4">
                      <div className="space-y-2.5">
                        <div>
                          <span className="inline-block rounded bg-[#B31B1B] px-2 py-0.5 text-xs font-medium text-[#FDF2DC]">
                            横批：{order.config.horizontalScroll}
                          </span>
                          <p className="mt-1.5 text-base font-semibold text-[#1F1A17]">
                            上联：{order.config.upperLine}
                            <span className="mx-2 text-[#C9B7A2]">|</span>
                            下联：{order.config.lowerLine}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 gap-2 rounded-xl border border-[#EFE5D5] bg-white p-3 text-xs text-[#4B3F36] sm:grid-cols-2">
                          <p>
                            <span className="text-[#8A796B]">字体与纸墨：</span>
                            {fontName} · {paperName} · {inkName}
                          </p>
                          <p>
                            <span className="text-[#8A796B]">制作工艺：</span>
                            {craftName}
                          </p>
                          <p>
                            <span className="text-[#8A796B]">尺寸材质：</span>
                            {sizeObj?.name}（{materialName}）
                          </p>
                          <p>
                            <span className="text-[#8A796B]">张贴与落款：</span>
                            {order.config.layoutDirection === "traditional"
                              ? "传统右起"
                              : "现代左起"}
                            {order.config.signatureText
                              ? ` · ${order.config.signatureText}`
                              : ""}
                            {order.config.showSeal
                              ? ` [${order.config.sealText}]`
                              : ""}
                          </p>
                        </div>

                        <div className="text-xs leading-relaxed text-[#5A4C42]">
                          <p>
                            <span className="text-[#8A796B]">收件信息：</span>
                            {order.customerName} · {order.contactInfo} ·{" "}
                            {order.shippingAddress}
                          </p>
                          {order.notes && (
                            <p className="mt-0.5 text-[#7B5A2E]">
                              <span className="text-[#8A796B]">定制叮嘱：</span>
                              {order.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-[#EFE5D5] pt-3">
                        <span className="text-xs text-[#7D6E62]">
                          单价 ¥{order.unitPrice} × {order.spec.quantity} 副
                        </span>
                        <span className="text-lg font-bold text-[#B31B1B]">
                          预估总价：¥{order.totalPrice}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
