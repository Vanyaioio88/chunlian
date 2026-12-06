"use client";

import { useEffect, useState } from "react";
import { CoupletEditor } from "@/components/CoupletEditor";
import { CoupletPreview } from "@/components/CoupletPreview";
import { Navbar } from "@/components/Navbar";
import { OrderModal } from "@/components/OrderModal";
import { DEFAULT_COUPLET_CONFIG } from "@/data/couplets";
import type {
  CoupletConfig,
  CoupletOrder,
  PreviewSceneMode,
} from "@/types/chunlian";

export default function StudioHomePage() {
  const [config, setConfig] = useState<CoupletConfig>(DEFAULT_COUPLET_CONFIG);
  const [sceneMode, setSceneMode] = useState<PreviewSceneMode>("print-sheet");
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [previewDataUrl, setPreviewDataUrl] = useState("");
  const [orderCount, setOrderCount] = useState<number>(0);

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => r.json())
      .then((data: { orders?: CoupletOrder[] }) => {
        if (Array.isArray(data.orders)) {
          setOrderCount(data.orders.length);
        }
      })
      .catch(() => {
        // Ignore initial badge fetch error
      });
  }, []);

  const handleOpenOrderModal = (dataUrl: string) => {
    setPreviewDataUrl(dataUrl);
    setOrderModalOpen(true);
  };

  const handleOrderCreated = () => {
    setOrderCount((c) => c + 1);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar orderCount={orderCount} />

      <main className="relative mx-auto w-full max-w-4xl flex-1 space-y-5 px-4 py-5 sm:px-6 sm:py-7">
        <div
          aria-hidden
          className="hero-wash pointer-events-none absolute inset-x-0 -top-4 h-[240px] sm:-top-6 sm:h-[320px]"
        />
        <header className="relative flex items-end justify-between gap-4">
          <div>
            <h2
              className="text-[26px] leading-tight tracking-wide sm:text-[34px]"
              style={{
                fontFamily: "'MaShanZheng', 'Kaiti SC', 'STKaiti', serif",
                color: "var(--hero-title)",
              }}
            >
              把年味，写进红纸里
            </h2>
            <p
              className="mt-1.5 text-xs sm:text-sm"
              style={{ color: "var(--hero-muted)" }}
            >
              选一副好联 · 挑字体纸墨 · 点击红联任意处即可改字
            </p>
          </div>
          <div className="hidden shrink-0 items-center gap-2.5 pb-1 sm:flex">
            <span className="h-11 w-px bg-gradient-to-b from-transparent via-[#C9A45C]/70 to-transparent" />
            <p
              className="text-[11px] leading-5 tracking-[0.25em]"
              style={{ color: "var(--hero-muted)" }}
            >
              岁序更新
              <br />
              万象春回
            </p>
          </div>
        </header>

        {/* Visual-First Hero Preview at the very top */}
        <CoupletPreview
          config={config}
          onConfigChange={setConfig}
          sceneMode={sceneMode}
          onSceneModeChange={setSceneMode}
          onOpenOrderModal={handleOpenOrderModal}
        />

        {/* Progressive-Disclosure Customizer */}
        <CoupletEditor config={config} onChange={setConfig} />

        <p
          className="pt-1 text-center text-xs"
          style={{ color: "var(--hero-muted)" }}
        >
          传统贴法：面向大门，上联居右（仄声收尾）、下联居左（平声收尾）
        </p>
      </main>

      <footer
        className="border-t py-3.5 text-center text-xs"
        style={{
          backgroundColor: "var(--footer-bg)",
          borderColor: "var(--footer-border)",
          color: "var(--hero-muted)",
        }}
      >
        麦芽糖对联工作室
      </footer>

      <OrderModal
        open={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        config={config}
        previewDataUrl={previewDataUrl}
        onOrderCreated={handleOrderCreated}
      />
    </div>
  );
}
