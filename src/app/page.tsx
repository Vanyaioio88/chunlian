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
  const [sceneMode, setSceneMode] = useState<PreviewSceneMode>("door-scene");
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

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-4 px-4 py-5 sm:px-6">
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

        <p className="pt-1 text-center text-xs text-[#8A796B]">
          传统贴法：面向大门，上联居右（仄声收尾）、下联居左（平声收尾）
        </p>
      </main>

      <footer className="border-t border-[#E6DAC8] bg-[#FAF5EC]/80 py-3.5 text-center text-xs text-[#7D6E62]">
        麦芽糖春联工作室 ·{" "}
        <a
          href="https://maltose.cc"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-[#9A5B25] underline-offset-2 hover:underline"
        >
          maltose.cc
        </a>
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
