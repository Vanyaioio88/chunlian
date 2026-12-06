"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Copy,
  Check,
  Loader2,
  X,
  ArrowRight,
} from "lucide-react";
import {
  CRAFT_OPTIONS,
  FONT_STYLE_OPTIONS,
  INK_COLOR_OPTIONS,
  MATERIAL_OPTIONS,
  PAPER_STYLE_OPTIONS,
  SIZE_OPTIONS,
  calculateUnitPrice,
} from "@/data/couplets";
import type {
  CoupletConfig,
  CoupletOrder,
  OrderSpec,
} from "@/types/chunlian";

interface OrderModalProps {
  open: boolean;
  onClose: () => void;
  config: CoupletConfig;
  previewDataUrl: string;
  onOrderCreated: (order: CoupletOrder) => void;
}

export function OrderModal({
  open,
  onClose,
  config,
  previewDataUrl,
  onOrderCreated,
}: OrderModalProps) {
  const [spec, setSpec] = useState<OrderSpec>({
    craftType: "handwritten",
    sizeSpec: "standard-104",
    paperMaterial: "sajin-xuan",
    quantity: 1,
  });
  const [customerName, setCustomerName] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdOrder, setCreatedOrder] = useState<CoupletOrder | null>(null);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const unitPrice = calculateUnitPrice(
    spec.craftType,
    spec.sizeSpec,
    spec.paperMaterial
  );
  const totalPrice = unitPrice * spec.quantity;

  const fontName =
    FONT_STYLE_OPTIONS.find((f) => f.id === config.fontStyle)?.name ??
    "曹全碑隶书";
  const paperName =
    PAPER_STYLE_OPTIONS.find((p) => p.id === config.paperStyle)?.name ?? "洒金红";
  const inkName =
    INK_COLOR_OPTIONS.find((i) => i.id === config.inkColor)?.name ?? "浓墨";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (
      !customerName.trim() ||
      !contactInfo.trim() ||
      !shippingAddress.trim()
    ) {
      setError("请填写完整的姓名、联系方式与收货地址。");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          config,
          spec,
          customerName,
          contactInfo,
          shippingAddress,
          notes,
          previewDataUrl,
        }),
      });
      const data = (await res.json()) as {
        order?: CoupletOrder;
        error?: string;
      };
      if (!res.ok || !data.order) {
        setError(data.error ?? "提交订单失败，请检查输入后重试。");
        return;
      }
      setCreatedOrder(data.order);
      onOrderCreated(data.order);
    } catch {
      setError("网络请求失败，请稍后重试。");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopySummary = async () => {
    if (!createdOrder) return;
    const craftName =
      CRAFT_OPTIONS.find((c) => c.id === createdOrder.spec.craftType)?.name ??
      "";
    const sizeName =
      SIZE_OPTIONS.find((s) => s.id === createdOrder.spec.sizeSpec)?.name ?? "";
    const text = [
      `【麦芽糖对联工作室定制单 ${createdOrder.id}】`,
      `上联：${createdOrder.config.upperLine}`,
      `下联：${createdOrder.config.lowerLine}`,
      `横批：${createdOrder.config.horizontalScroll}`,
      `书体纸墨：${fontName} / ${paperName} / ${inkName}`,
      `规格工艺：${craftName} · ${sizeName} × ${createdOrder.spec.quantity}副`,
      `参考总价：¥${createdOrder.totalPrice}`,
      `联系人：${createdOrder.customerName} (${createdOrder.contactInfo})`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const resetAndClose = () => {
    setCreatedOrder(null);
    setError("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#180E0B]/60 p-4 backdrop-blur-xs">
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#DFD0BA] bg-[#FCF9F3] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EAE0CE] bg-[#FAF5EC]/95 px-5 py-4 backdrop-blur-sm">
          <div>
            <h2 className="text-base font-semibold text-[#1F1A17] sm:text-lg">
              {createdOrder ? "定制订单已生成" : "春联定制下单"}
            </h2>
            <p className="text-xs text-[#7D6E62]">
              {createdOrder
                ? "暂无需在线支付，请保留订单凭证以便沟通书写细节"
                : "您的预览效果图将随订单一并提交给书者/工坊留档"}
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="rounded-lg p-1.5 text-[#75675B] transition-colors hover:bg-[#EFE5D4] hover:text-[#1F1A17]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {createdOrder ? (
          <div className="space-y-5 p-6">
            <div className="flex flex-col items-center rounded-2xl border border-[#D4B684]/50 bg-white p-6 text-center shadow-xs">
              <CheckCircle2 className="h-12 w-12 text-[#2E7D4F]" />
              <h3 className="mt-3 text-lg font-semibold text-[#1F1A17]">
                下单成功！订单号 {createdOrder.id}
              </h3>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-[#6E6259]">
                已保存您的春联设计大图及定制参数。您可以直接复制下方定制清单，发送给店主确认排期与付款。
              </p>

              <div className="mt-5 grid w-full grid-cols-1 gap-4 rounded-xl border border-[#EFE5D5] bg-[#FAF6EE] p-4 text-left sm:grid-cols-[120px_1fr]">
                {previewDataUrl && (
                  <img
                    src={previewDataUrl}
                    alt="已提交的春联预览"
                    className="mx-auto h-32 w-auto rounded-lg border border-[#DECDB6] object-cover shadow-xs"
                  />
                )}
                <div className="space-y-1.5 text-xs text-[#3C312B]">
                  <p className="font-semibold text-[#B31B1B]">
                    【{createdOrder.config.horizontalScroll}】{" "}
                    {createdOrder.config.upperLine} /{" "}
                    {createdOrder.config.lowerLine}
                  </p>
                  <p>
                    字体与纸墨：{fontName} · {paperName} · {inkName}
                  </p>
                  <p>
                    工艺与数量：
                    {
                      CRAFT_OPTIONS.find(
                        (c) => c.id === createdOrder.spec.craftType
                      )?.name
                    }{" "}
                    × {createdOrder.spec.quantity} 副
                  </p>
                  <p>
                    收货人：{createdOrder.customerName}（
                    {createdOrder.contactInfo}）
                  </p>
                  <p className="pt-1 text-sm font-semibold text-[#B31B1B]">
                    预估金额：¥{createdOrder.totalPrice}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4B684] bg-white px-4 py-2.5 text-sm font-medium text-[#4A3828] hover:bg-[#F7EFE1]"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-[#2E7D4F]" />
                      <span>已复制定制清单</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>复制定制清单</span>
                    </>
                  )}
                </button>
                <Link
                  href="/orders"
                  onClick={resetAndClose}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#B31B1B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#991515]"
                >
                  <span>前往查看定制订单</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
            {/* Design Snapshot Summary */}
            <div className="flex flex-col gap-4 rounded-xl border border-[#E5D7C1] bg-white p-4 sm:flex-row sm:items-center">
              {previewDataUrl && (
                <img
                  src={previewDataUrl}
                  alt="春联设计预览"
                  className="h-28 w-auto shrink-0 self-center rounded-lg border border-[#DECDB6] object-contain shadow-xs"
                />
              )}
              <div className="flex-1 space-y-1 text-xs">
                <span className="inline-block rounded bg-[#B31B1B]/10 px-2 py-0.5 font-medium text-[#B31B1B]">
                  已关联当前生成效果图
                </span>
                <p className="pt-1 text-sm font-semibold text-[#1F1A17]">
                  {config.upperLine} / {config.lowerLine}
                </p>
                <p className="text-[#6E6259]">
                  横批：{config.horizontalScroll} · 书体：{fontName} · 纸面：
                  {paperName} · 墨色：{inkName}
                </p>
                {config.signatureText && (
                  <p className="text-[#8A796B]">
                    落款：{config.signatureText}
                    {config.showSeal ? `（钤印：${config.sealText}）` : ""}
                  </p>
                )}
              </div>
            </div>

            {/* Craft Type */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-[#2E241E]">
                1. 选择制作工艺
              </label>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {CRAFT_OPTIONS.map((craft) => {
                  const active = spec.craftType === craft.id;
                  return (
                    <button
                      key={craft.id}
                      type="button"
                      onClick={() =>
                        setSpec((prev) => ({ ...prev, craftType: craft.id }))
                      }
                      className={`rounded-xl border p-3.5 text-left transition-all ${
                        active
                          ? "border-[#B31B1B] bg-[#B31B1B]/5 ring-1 ring-[#B31B1B]/20"
                          : "border-[#E3D5C1] bg-white hover:border-[#CCA872]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-[#1F1A17]">
                          {craft.name}
                        </span>
                        <span className="text-xs font-semibold text-[#B31B1B]">
                          基础 ¥{craft.priceDelta}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-snug text-[#736457]">
                        {craft.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size & Material */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-[#2E241E]">
                  2. 春联尺寸规格
                </label>
                <div className="space-y-2">
                  {SIZE_OPTIONS.map((s) => {
                    const active = spec.sizeSpec === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() =>
                          setSpec((prev) => ({ ...prev, sizeSpec: s.id }))
                        }
                        className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                          active
                            ? "border-[#B31B1B] bg-[#B31B1B]/5"
                            : "border-[#E3D5C1] bg-white hover:border-[#CCA872]"
                        }`}
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#1F1A17]">
                            {s.name}
                          </p>
                          <p className="text-[11px] text-[#7D6E62]">
                            {s.dimensions}
                          </p>
                        </div>
                        <span className="text-xs font-medium text-[#9B6B28]">
                          {s.priceDelta === 0 ? "标准" : `+¥${s.priceDelta}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-[#2E241E]">
                  3. 宣纸与装裱材质
                </label>
                <div className="space-y-2">
                  {MATERIAL_OPTIONS.map((m) => {
                    const active = spec.paperMaterial === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() =>
                          setSpec((prev) => ({ ...prev, paperMaterial: m.id }))
                        }
                        className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                          active
                            ? "border-[#B31B1B] bg-[#B31B1B]/5"
                            : "border-[#E3D5C1] bg-white hover:border-[#CCA872]"
                        }`}
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#1F1A17]">
                            {m.name}
                          </p>
                          <p className="text-[11px] text-[#7D6E62]">
                            {m.desc}
                          </p>
                        </div>
                        <span className="text-xs font-medium text-[#9B6B28]">
                          {m.priceDelta === 0 ? "标配" : `+¥${m.priceDelta}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Customer Info */}
            <div className="space-y-3 border-t border-[#EFE5D5] pt-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#2E241E]">
                  4. 定制人及收货信息
                </h3>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[#6E6259]">定制副数：</span>
                  <button
                    type="button"
                    onClick={() =>
                      setSpec((p) => ({
                        ...p,
                        quantity: Math.max(1, p.quantity - 1),
                      }))
                    }
                    className="h-6 w-6 rounded border border-[#DFD1BC] bg-white text-center font-medium hover:bg-[#F3E9D8]"
                  >
                    -
                  </button>
                  <span className="w-6 text-center font-semibold">
                    {spec.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSpec((p) => ({
                        ...p,
                        quantity: Math.min(20, p.quantity + 1),
                      }))
                    }
                    className="h-6 w-6 rounded border border-[#DFD1BC] bg-white text-center font-medium hover:bg-[#F3E9D8]"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="您的称呼 / 收件人姓名 *"
                  className="rounded-xl border border-[#DFD1BC] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#B31B1B]"
                />
                <input
                  type="text"
                  required
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  placeholder="手机号或微信号 *"
                  className="rounded-xl border border-[#DFD1BC] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#B31B1B]"
                />
              </div>

              <input
                type="text"
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="详细收货地址（省市区 + 街道门牌）*"
                className="w-full rounded-xl border border-[#DFD1BC] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#B31B1B]"
              />

              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="给书者的特别叮嘱（选填，例如：隶书蚕头燕尾再舒展些 / 希望年前十天寄出）"
                className="w-full rounded-xl border border-[#DFD1BC] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#B31B1B]"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-[#B31B1B]/30 bg-[#B31B1B]/8 px-3.5 py-2.5 text-xs font-medium text-[#991515]">
                {error}
              </div>
            )}

            {/* Footer */}
            <div className="flex flex-col gap-3 border-t border-[#EFE5D5] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs text-[#7D6E62]">
                  单副 ¥{unitPrice} × {spec.quantity} 副（提交订单后确认细节再付款）
                </p>
                <p className="text-xl font-bold text-[#B31B1B]">
                  预估总价：¥{totalPrice}
                </p>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B31B1B] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#991515] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>提交定制订单</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
