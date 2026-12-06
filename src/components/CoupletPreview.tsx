"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  Download,
  Eye,
  FileImage,
  Loader2,
  MousePointerClick,
  Shuffle,
  ShoppingBag,
  X,
} from "lucide-react";
import {
  BORDER_STYLE_OPTIONS,
  COUPLET_PRESETS,
  FONT_STYLE_OPTIONS,
  INK_COLOR_OPTIONS,
  PAPER_STYLE_OPTIONS,
} from "@/data/couplets";
import {
  getCoupletHotspots,
  renderCoupletCanvas,
  type CoupletRegionId,
} from "@/lib/couplet-canvas";
import type {
  CoupletConfig,
  FuStyleId,
  PreviewSceneMode,
} from "@/types/chunlian";

interface CoupletPreviewProps {
  config: CoupletConfig;
  onConfigChange: (next: CoupletConfig) => void;
  sceneMode: PreviewSceneMode;
  onSceneModeChange: (mode: PreviewSceneMode) => void;
  onOpenOrderModal: (previewDataUrl: string) => void;
}

const REGION_META: Record<
  CoupletRegionId,
  { title: string; placeholder: string; maxLength: number; hint: string }
> = {
  upper: {
    title: "上联",
    placeholder: "输入上联（如：银羊启泰千门瑞）",
    maxLength: 12,
    hint: "建议 5 / 7 / 9 字，末字仄声为佳",
  },
  lower: {
    title: "下联",
    placeholder: "输入下联（如：墨韵迎春万户新）",
    maxLength: 12,
    hint: "字数建议与上联一致，末字平声为佳",
  },
  horizontal: {
    title: "横批",
    placeholder: "输入横批（如：吉羊纳福）",
    maxLength: 6,
    hint: "建议 4 字，统领上下联意境",
  },
  fu: {
    title: "门心",
    placeholder: "福",
    maxLength: 1,
    hint: "通常写「福」或「春」字",
  },
};

export function CoupletPreview({
  config,
  onConfigChange,
  sceneMode,
  onSceneModeChange,
  onOpenOrderModal,
}: CoupletPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const hasRenderedOnceRef = useRef(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [activeRegion, setActiveRegion] = useState<CoupletRegionId | null>(
    null
  );
  const [orderNotice, setOrderNotice] = useState(false);

  useEffect(() => {
    if (!orderNotice) return;
    const timer = window.setTimeout(() => setOrderNotice(false), 2200);
    return () => window.clearTimeout(timer);
  }, [orderNotice]);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const delay = hasRenderedOnceRef.current ? 16 : 50;
    const renderTimer = window.setTimeout(() => {
      renderCoupletCanvas(canvas, config, sceneMode).then(() => {
        if (!cancelled) {
          hasRenderedOnceRef.current = true;
          setInitialLoading(false);
        }
      });
    }, delay);

    return () => {
      cancelled = true;
      window.clearTimeout(renderTimer);
    };
  }, [config, sceneMode]);

  useEffect(() => {
    if (!activeRegion) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 30);
    return () => window.clearTimeout(timer);
  }, [activeRegion]);

  useEffect(() => {
    if (!activeRegion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveRegion(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeRegion]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    const safeTitle = (config.horizontalScroll || "春联")
      .trim()
      .replace(/\s+/g, "");
    link.download = `麦芽糖春联-${safeTitle}-${sceneMode === "door-scene" ? "门扉实景" : "高清平铺"}.png`;
    link.href = dataUrl;
    link.click();
  };

  const handleOrderClick = () => {
    setOrderNotice(true);
  };

  const handleShufflePreset = () => {
    const currentIndex = COUPLET_PRESETS.findIndex(
      (p) =>
        p.upperLine === config.upperLine && p.lowerLine === config.lowerLine
    );
    const nextIndex = (currentIndex + 1) % COUPLET_PRESETS.length;
    const next = COUPLET_PRESETS[nextIndex];
    onConfigChange({
      ...config,
      upperLine: next.upperLine,
      lowerLine: next.lowerLine,
      horizontalScroll: next.horizontalScroll,
    });
  };

  const hotspots = getCoupletHotspots(
    sceneMode,
    config.layoutDirection,
    config.fuStyle !== "none"
  );

  const getRegionValue = (region: CoupletRegionId): string => {
    if (region === "upper") return config.upperLine;
    if (region === "lower") return config.lowerLine;
    if (region === "horizontal") return config.horizontalScroll;
    return config.fuChar;
  };

  const setRegionValue = (region: CoupletRegionId, value: string) => {
    if (region === "upper") {
      onConfigChange({ ...config, upperLine: value });
    } else if (region === "lower") {
      onConfigChange({ ...config, lowerLine: value });
    } else if (region === "horizontal") {
      onConfigChange({ ...config, horizontalScroll: value });
    } else {
      onConfigChange({ ...config, fuChar: value });
    }
  };

  // Position the floating popover so it stays beside (never covering) the edited scroll
  const getPopoverPositionClass = (region: CoupletRegionId): string => {
    const isTraditional = config.layoutDirection === "traditional";
    if (region === "horizontal") {
      return "left-1/2 top-[20%] -translate-x-1/2";
    }
    if (region === "fu") {
      return "left-1/2 bottom-4 -translate-x-1/2 sm:top-[64%] sm:bottom-auto";
    }
    const isOnRight =
      (region === "upper" && isTraditional) ||
      (region === "lower" && !isTraditional);
    // If editing the right scroll, dock popover to the center-left; if editing the left scroll, dock center-right
    return isOnRight
      ? "left-1/2 bottom-4 -translate-x-1/2 sm:left-[24%] sm:top-[32%] sm:bottom-auto sm:translate-x-0"
      : "left-1/2 bottom-4 -translate-x-1/2 sm:right-[24%] sm:left-auto sm:top-[32%] sm:bottom-auto sm:translate-x-0";
  };

  const activeMeta = activeRegion ? REGION_META[activeRegion] : null;

  return (
    <section className="relative rounded-[26px] border border-[#E0CFB5] bg-[#FCF8F0] p-3.5 shadow-[0_24px_60px_-36px_rgba(92,58,32,0.45)] sm:p-5">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-1.5 rounded-[22px] border border-[#D8C19A]/35"
      />
      {/* Minimal Top Switch */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-[#DED0BA] bg-[#F4ECE0] p-0.5">
          <button
            type="button"
            onClick={() => onSceneModeChange("print-sheet")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
              sceneMode === "print-sheet"
                ? "bg-[#B31B1B] text-[#FAF5EC] shadow-xs"
                : "text-[#5E5045] hover:text-[#1F1A17]"
            }`}
          >
            <FileImage className="h-3.5 w-3.5" />
            <span>平铺大图</span>
          </button>
          <button
            type="button"
            onClick={() => onSceneModeChange("door-scene")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
              sceneMode === "door-scene"
                ? "bg-[#B31B1B] text-[#FAF5EC] shadow-xs"
                : "text-[#5E5045] hover:text-[#1F1A17]"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>门扉实景</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1 text-xs text-[#8A796B] sm:inline-flex">
            <MousePointerClick className="h-3.5 w-3.5 text-[#B31B1B]/75" />
            <span>点击图中红联可直接改字</span>
          </span>
          <button
            type="button"
            onClick={handleShufflePreset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD1BC] bg-white px-3 py-1.5 text-xs font-medium text-[#4A3B31] transition-colors hover:border-[#B31B1B]/40 hover:text-[#B31B1B]"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>换一副好联</span>
          </button>
        </div>
      </div>

      {/* Hero Artwork Canvas + Clickable Hotspots + Floating Inline Editor */}
      <div
        className="relative flex items-center justify-center overflow-hidden rounded-2xl border border-[#E5D7C2] bg-[#F1E7D8] p-2.5 sm:p-5"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setActiveRegion(null);
          }
        }}
      >
        {initialLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#F1E7D8]/80 backdrop-blur-[1px]">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FAF5EC] px-4 py-1.5 text-xs font-medium text-[#4B3B30] shadow-md">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#B31B1B]" />
              <span>研墨渲染中…</span>
            </div>
          </div>
        )}

        {/* Tightly wrapped canvas container so percentage hotspots align 1:1 */}
        <div className="relative inline-block max-w-full">
          <canvas
            ref={canvasRef}
            onClick={() => setActiveRegion(null)}
            className="block max-h-[560px] w-auto max-w-full rounded-lg shadow-2xl"
          />

          {/* Interactive Couplet Scroll Hotspots */}
          {!initialLoading &&
            hotspots.map((spot) => {
              const isSelected = activeRegion === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  aria-label={`编辑${spot.label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveRegion(isSelected ? null : spot.id);
                  }}
                  style={{
                    left: `${spot.leftPct}%`,
                    top: `${spot.topPct}%`,
                    width: `${spot.widthPct}%`,
                    height: `${spot.heightPct}%`,
                  }}
                  className={`group absolute cursor-pointer rounded-md transition-all focus:outline-none ${
                    isSelected
                      ? "ring-2 ring-[#FCE8B2] bg-[#FCE8B2]/10 shadow-[0_0_24px_rgba(252,232,178,0.45)]"
                      : "hover:ring-2 hover:ring-[#F6D16C]/75 hover:bg-[#F6D16C]/5"
                  } ${spot.isDiamond ? "rounded-full" : ""}`}
                >
                  <span
                    className={`pointer-events-none absolute left-1/2 -top-3 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-medium shadow-sm transition-opacity ${
                      isSelected
                        ? "bg-[#FCE8B2] text-[#5C120E] opacity-100"
                        : "bg-[#1F1A17]/85 text-[#FAF5EC] opacity-0 group-hover:opacity-100"
                    }`}
                  >
                    {isSelected ? `正在编辑${spot.label}` : `点击改${spot.label}`}
                  </span>
                </button>
              );
            })}
        </div>

        {/* Floating Live Editor Popover */}
        {activeRegion && activeMeta && (
          <div
            role="dialog"
            aria-label={`浮层实时编辑${activeMeta.title}`}
            onClick={(e) => e.stopPropagation()}
            className={`absolute z-20 w-[calc(100%-1.5rem)] max-w-xs rounded-2xl border border-[#DFC7A0] bg-[#FFFDF9]/96 p-3.5 shadow-2xl backdrop-blur-md transition-all ${getPopoverPositionClass(
              activeRegion
            )}`}
          >
            {/* Quick Region Switch Tabs */}
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div className="flex gap-1 rounded-lg bg-[#F3ECE0] p-0.5">
                {(
                  [
                    { id: "upper", label: "上联" },
                    { id: "lower", label: "下联" },
                    { id: "horizontal", label: "横批" },
                    ...(config.fuStyle !== "none"
                      ? [{ id: "fu" as const, label: "福字" }]
                      : []),
                  ] as { id: CoupletRegionId; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveRegion(tab.id)}
                    className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                      activeRegion === tab.id
                        ? "bg-[#B31B1B] text-white shadow-xs"
                        : "text-[#5D4F44] hover:text-[#1F1A17]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                aria-label="关闭浮层"
                onClick={() => setActiveRegion(null)}
                className="rounded-lg p-1 text-[#7D6E62] hover:bg-[#EFE5D4] hover:text-[#1F1A17]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Live Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-[#7D6E62]">
                <span>实时输入即刻预览</span>
                <span>
                  {Array.from(getRegionValue(activeRegion).trim()).length} /{" "}
                  {activeMeta.maxLength} 字
                </span>
              </div>

              <input
                ref={inputRef}
                type="text"
                maxLength={activeMeta.maxLength}
                value={getRegionValue(activeRegion)}
                onChange={(e) => setRegionValue(activeRegion, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    setActiveRegion(null);
                  }
                }}
                placeholder={activeMeta.placeholder}
                className="w-full rounded-xl border border-[#D4B684] bg-white px-3 py-2 text-sm font-medium text-[#1F1A17] outline-none ring-2 ring-[#B31B1B]/10 focus:border-[#B31B1B]"
              />

              {activeRegion === "fu" && (
                <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#E5D7C1] bg-[#F7F1E6] p-1">
                  {(
                    [
                      { id: "upright", label: "正贴" },
                      { id: "inverted", label: "倒贴" },
                      { id: "none", label: "隐藏" },
                    ] as { id: FuStyleId; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onConfigChange({ ...config, fuStyle: opt.id });
                        if (opt.id === "none") setActiveRegion(null);
                      }}
                      className={`rounded-lg py-1 text-xs font-medium transition-colors ${
                        config.fuStyle === opt.id
                          ? "bg-[#B31B1B] text-white"
                          : "text-[#635449]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between pt-0.5">
                <span className="text-[11px] text-[#8A796B]">
                  {activeMeta.hint}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveRegion(null)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#1F1A17] px-2.5 py-1 text-xs font-medium text-[#FAF5EC] hover:bg-[#3A302B]"
                >
                  <Check className="h-3 w-3" />
                  <span>完成</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Font & Paper Controls */}
      <div className="mt-4 space-y-4 rounded-2xl border border-[#E7DBC8] bg-[#FFFDF9] p-3.5 sm:p-4">
        <div className="space-y-1.5">
          <p className="text-sm font-semibold text-[#2E241E]">
            字体
          </p>
          <div className="grid grid-cols-5 gap-1.5">
            {FONT_STYLE_OPTIONS.map((font) => {
              const active = config.fontStyle === font.id;
              return (
                <button
                  key={font.id}
                  type="button"
                  title={font.name}
                  onClick={() =>
                    onConfigChange({ ...config, fontStyle: font.id })
                  }
                  className={`flex items-center justify-center rounded-xl border px-1 py-2.5 text-center transition-all ${
                    active
                      ? "border-[#B31B1B] bg-[#B31B1B]/5"
                      : "border-[#E6D9C5] bg-white hover:border-[#CCA872]"
                  }`}
                >
                  <p
                    className="w-full text-center text-[13px] font-semibold leading-tight text-[#1F1A17]"
                    style={{
                      fontFamily: font.fontFamily,
                      fontWeight: font.weight,
                    }}
                  >
                    {font.name}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="space-y-1.5">
            <p className="text-sm font-semibold text-[#2E241E]">
              纸张底纹
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {PAPER_STYLE_OPTIONS.map((paper) => {
                const active = config.paperStyle === paper.id;
                return (
                  <button
                    key={paper.id}
                    type="button"
                    title={paper.name}
                    aria-label={`纸张底纹：${paper.name}`}
                    onClick={() =>
                      onConfigChange({ ...config, paperStyle: paper.id })
                    }
                    className={`h-8 w-8 rounded-md border transition-all ${
                      active
                        ? "scale-105 border-[#B31B1B] ring-2 ring-[#B31B1B]/30"
                        : "border-black/10 hover:scale-105"
                    }`}
                    style={{
                      backgroundImage: paper.hasGoldSpeckles
                        ? `radial-gradient(circle, rgba(247, 214, 128, 0.9) 1px, transparent 1.5px), radial-gradient(circle, rgba(247, 214, 128, 0.55) 1px, transparent 1.5px), linear-gradient(150deg, ${paper.gradientTop}, ${paper.gradientBottom})`
                        : `linear-gradient(150deg, ${paper.gradientTop}, ${paper.gradientBottom})`,
                      backgroundSize: paper.hasGoldSpeckles
                        ? "10px 10px, 14px 14px, 100% 100%"
                        : undefined,
                      backgroundPosition: paper.hasGoldSpeckles
                        ? "0 0, 5px 6px, 0 0"
                        : undefined,
                    }}
                  />
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-sm font-semibold text-[#2E241E]">
              墨色
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {INK_COLOR_OPTIONS.map((ink) => {
                const active = config.inkColor === ink.id;
                return (
                  <button
                    key={ink.id}
                    type="button"
                    title={ink.name}
                    aria-label={`墨色：${ink.name}`}
                    onClick={() =>
                      onConfigChange({ ...config, inkColor: ink.id })
                    }
                    className={`h-8 w-8 rounded-full border transition-all ${
                      active
                        ? "scale-110 border-[#1F1A17] ring-2 ring-[#B31B1B]/35"
                        : "border-black/15 hover:scale-105"
                    }`}
                    style={{ backgroundColor: ink.swatch }}
                  />
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-sm font-semibold text-[#2E241E]">
              边框纹饰
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {BORDER_STYLE_OPTIONS.map((border) => {
                const active = config.borderStyle === border.id;
                return (
                  <button
                    key={border.id}
                    type="button"
                    title={border.name}
                    aria-label={`边框：${border.name}`}
                    onClick={() =>
                      onConfigChange({ ...config, borderStyle: border.id })
                    }
                    className={`flex h-8 w-8 items-center justify-center rounded-md border bg-white transition-all ${
                      active
                        ? "scale-105 border-[#B31B1B] ring-2 ring-[#B31B1B]/30"
                        : "border-[#E6D9C5] hover:scale-105"
                    }`}
                  >
                    {border.id === "none" ? (
                      <span className="h-4 w-4 rounded-[2px] border border-dashed border-[#BFAE95]" />
                    ) : border.id === "gold-line" ? (
                      <span className="h-4 w-4 rounded-[2px] border-2 border-[#D4AF61]" />
                    ) : (
                      <span className="relative h-4 w-4 rounded-[2px] border-2 border-[#D4AF61]">
                        <span className="absolute inset-[2px] rounded-[1px] border border-[#D4AF61]/70" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Primary Actions */}
      <div className="mt-3 flex items-center gap-2.5 sm:justify-end">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D4B684] bg-white px-4 py-2.5 text-sm font-medium text-[#4A3828] transition-colors hover:bg-[#F7EFE1] sm:flex-none"
          >
            <Download className="h-4 w-4 text-[#9B6B28]" />
            <span>保存图片</span>
          </button>
          <button
            type="button"
            aria-disabled="true"
            onClick={handleOrderClick}
            className="inline-flex flex-1 cursor-not-allowed items-center justify-center gap-1.5 rounded-xl bg-[#E6DDD0] px-5 py-2.5 text-sm font-semibold text-[#9A8A7A] sm:flex-none"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>定制下单</span>
          </button>
      </div>

      {orderNotice && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#1F1A17] px-4 py-2 text-xs font-medium text-[#FAF5EC] shadow-lg">
          定制下单即将开放，敬请期待
        </div>
      )}
    </section>
  );
}
