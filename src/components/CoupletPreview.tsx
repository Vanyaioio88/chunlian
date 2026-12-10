"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  Download,
  Eye,
  FileImage,
  Loader2,
  MousePointerClick,
  Share2,
  Shuffle,
  Smartphone,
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
  buildShareUrl,
  copyTextToClipboard,
  shouldUseLongPressSaveModal,
} from "@/lib/chinese-script";
import {
  getCoupletHotspots,
  preloadSceneBackdrops,
  renderCoupletCanvas,
  renderWallpaperCanvas,
  type CoupletRegionId,
} from "@/lib/couplet-canvas";
import type {
  CoupletConfig,
  DoorSceneVariant,
  FuStyleId,
  PreviewSceneMode,
  PrintSheetVariant,
} from "@/types/chunlian";

const DOOR_SCENE_OPTIONS: {
  id: DoorSceneVariant;
  label: string;
  bgImage: string;
}[] = [
  {
    id: "jiangnan-snow",
    label: "江南瑞雪",
    bgImage: "/images/door-jiangnan-snow.webp",
  },
  { id: "palace", label: "故宫朱门", bgImage: "/images/door-palace.webp" },
  { id: "courtyard", label: "四合院暖灯", bgImage: "/images/door-courtyard.webp" },
];

const PRINT_SHEET_OPTIONS: {
  id: PrintSheetVariant;
  label: string;
  bgImage: string;
}[] = [
  {
    id: "qingming",
    label: "清明上河",
    bgImage: "/images/print-sheet-qingming.webp",
  },
  { id: "brocade", label: "祥云绫裱", bgImage: "/images/print-sheet-bg.webp" },
  {
    id: "shanshui",
    label: "水墨山水",
    bgImage: "/images/print-sheet-shanshui.webp",
  },
];

const SNOW_FLAKES = [
  { left: 6, size: 3.5, opacity: 0.45, duration: 13.5, delay: -2.1, sway: 14, drift: -8, blur: 0.6 },
  { left: 13, size: 5, opacity: 0.62, duration: 10.8, delay: -6.4, sway: -16, drift: 10, blur: 0.2 },
  { left: 21, size: 2.8, opacity: 0.36, duration: 16.2, delay: -11.0, sway: 10, drift: -6, blur: 1.0 },
  { left: 28, size: 4.2, opacity: 0.54, duration: 12.4, delay: -4.2, sway: -12, drift: 8, blur: 0.4 },
  { left: 34, size: 3.0, opacity: 0.4, duration: 15.0, delay: -9.5, sway: 15, drift: -10, blur: 0.8 },
  { left: 41, size: 5.5, opacity: 0.65, duration: 9.8, delay: -1.6, sway: -14, drift: 12, blur: 0.2 },
  { left: 48, size: 3.2, opacity: 0.38, duration: 14.6, delay: -7.8, sway: 12, drift: -8, blur: 0.9 },
  { left: 55, size: 4.5, opacity: 0.56, duration: 11.6, delay: -3.3, sway: -18, drift: 9, blur: 0.3 },
  { left: 62, size: 2.6, opacity: 0.34, duration: 17.4, delay: -13.1, sway: 11, drift: -5, blur: 1.1 },
  { left: 68, size: 5.2, opacity: 0.64, duration: 10.4, delay: -5.2, sway: -15, drift: 11, blur: 0.2 },
  { left: 75, size: 3.6, opacity: 0.46, duration: 13.8, delay: -8.7, sway: 16, drift: -9, blur: 0.6 },
  { left: 82, size: 4.0, opacity: 0.52, duration: 12.2, delay: -2.9, sway: -11, drift: 7, blur: 0.4 },
  { left: 88, size: 2.8, opacity: 0.38, duration: 15.8, delay: -10.4, sway: 13, drift: -7, blur: 0.9 },
  { left: 94, size: 4.8, opacity: 0.58, duration: 11.2, delay: -4.8, sway: -14, drift: 8, blur: 0.3 },
  { left: 18, size: 3.8, opacity: 0.48, duration: 14.2, delay: -12.3, sway: 12, drift: -10, blur: 0.5 },
  { left: 45, size: 2.8, opacity: 0.35, duration: 16.8, delay: -6.1, sway: -10, drift: 6, blur: 1.0 },
  { left: 71, size: 4.4, opacity: 0.55, duration: 11.9, delay: -9.0, sway: 14, drift: -8, blur: 0.4 },
  { left: 91, size: 3.2, opacity: 0.42, duration: 14.8, delay: -1.2, sway: -12, drift: 9, blur: 0.7 },
] as const;

const QINGMING_RIPPLES = [
  { top: 10, left: 26, width: 34, height: 1.5, opacity: 0.36, duration: 7.4, delay: -1.2, shift: 7 },
  { top: 19, left: 48, width: 32, height: 1.5, opacity: 0.4, duration: 8.6, delay: -4.1, shift: -8 },
  { top: 30, left: 16, width: 42, height: 2, opacity: 0.46, duration: 6.8, delay: -2.5, shift: 10 },
  { top: 39, left: 42, width: 38, height: 2, opacity: 0.44, duration: 9.2, delay: -5.8, shift: -9 },
  { top: 49, left: 22, width: 46, height: 2, opacity: 0.5, duration: 7.8, delay: -0.9, shift: 11 },
  { top: 58, left: 46, width: 40, height: 2, opacity: 0.46, duration: 8.4, delay: -3.7, shift: -10 },
  { top: 68, left: 14, width: 50, height: 2.5, opacity: 0.52, duration: 7.2, delay: -6.2, shift: 12 },
  { top: 77, left: 38, width: 48, height: 2.5, opacity: 0.48, duration: 9.5, delay: -2.0, shift: -11 },
  { top: 86, left: 20, width: 52, height: 2.5, opacity: 0.5, duration: 8.0, delay: -4.9, shift: 10 },
  { top: 93, left: 44, width: 42, height: 2, opacity: 0.42, duration: 8.8, delay: -1.5, shift: -9 },
] as const;

interface CoupletPreviewProps {
  config: CoupletConfig;
  onConfigChange: (next: CoupletConfig) => void;
  sceneMode: PreviewSceneMode;
  onSceneModeChange: (mode: PreviewSceneMode) => void;
  doorVariant: DoorSceneVariant;
  onDoorVariantChange: (variant: DoorSceneVariant) => void;
  printVariant: PrintSheetVariant;
  onPrintVariantChange: (variant: PrintSheetVariant) => void;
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
  doorVariant,
  onDoorVariantChange,
  printVariant,
  onPrintVariantChange,
}: CoupletPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const hasRenderedOnceRef = useRef(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [activeRegion, setActiveRegion] = useState<CoupletRegionId | null>(
    null
  );
  const [shareCopied, setShareCopied] = useState(false);
  const [exportingWallpaper, setExportingWallpaper] = useState(false);
  const [saveModal, setSaveModal] = useState<{
    dataUrl: string;
    filename: string;
    title: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const runRender = () => {
      renderCoupletCanvas(
        canvas,
        config,
        sceneMode,
        doorVariant,
        printVariant
      ).then(() => {
        if (!cancelled) {
          const wasFirst = !hasRenderedOnceRef.current;
          hasRenderedOnceRef.current = true;
          setInitialLoading(false);
          if (wasFirst) {
            window.setTimeout(() => preloadSceneBackdrops(), 500);
          }
        }
      });
    };

    if (!hasRenderedOnceRef.current) {
      runRender();
      return () => {
        cancelled = true;
      };
    }

    const renderTimer = window.setTimeout(runRender, 16);
    return () => {
      cancelled = true;
      window.clearTimeout(renderTimer);
    };
  }, [config, sceneMode, doorVariant, printVariant]);

  useEffect(() => {
    if (!activeRegion) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 30);
    return () => window.clearTimeout(timer);
  }, [activeRegion]);

  useEffect(() => {
    if (!activeRegion && !saveModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveRegion(null);
        setSaveModal(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeRegion, saveModal]);

  const getExportMeta = () => {
    const safeTitle = (config.horizontalScroll || "春联")
      .trim()
      .replace(/\s+/g, "");
    const variantLabel =
      sceneMode === "door-scene"
        ? (DOOR_SCENE_OPTIONS.find((opt) => opt.id === doorVariant)?.label ??
          "门扉实景")
        : (PRINT_SHEET_OPTIONS.find((opt) => opt.id === printVariant)?.label ??
          "高清平铺");
    return { safeTitle, variantLabel };
  };

  const triggerSaveOrModal = (
    dataUrl: string,
    filename: string,
    title: string
  ) => {
    if (shouldUseLongPressSaveModal()) {
      setSaveModal({ dataUrl, filename, title });
      return;
    }
    const link = document.createElement("a");
    link.download = filename;
    link.href = dataUrl;
    link.click();
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    const { safeTitle, variantLabel } = getExportMeta();
    triggerSaveOrModal(
      dataUrl,
      `麦芽糖春联-${safeTitle}-${variantLabel}.png`,
      "长按下方高清图保存到相册"
    );
  };

  const handleDownloadWallpaper = async () => {
    if (exportingWallpaper) return;
    setExportingWallpaper(true);
    try {
      const offscreen = document.createElement("canvas");
      await renderWallpaperCanvas(
        offscreen,
        config,
        sceneMode,
        doorVariant,
        printVariant
      );
      const dataUrl = offscreen.toDataURL("image/png");
      const { safeTitle, variantLabel } = getExportMeta();
      triggerSaveOrModal(
        dataUrl,
        `麦芽糖春联壁纸-${safeTitle}-${variantLabel}-9x16.png`,
        "9:16 手机锁屏壁纸 · 长按保存到相册"
      );
    } finally {
      setExportingWallpaper(false);
    }
  };

  const handleCopyShareLink = async () => {
    const url = buildShareUrl({
      config,
      sceneMode,
      doorVariant,
      printVariant,
    });
    const ok = await copyTextToClipboard(url);
    if (ok) {
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2200);
    }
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
    <section className="relative rounded-[24px] border border-[#DFCBB0]/85 bg-[#FCF8F0]/84 p-3.5 shadow-[0_24px_60px_-36px_rgba(92,58,32,0.45)] backdrop-blur-md sm:p-5">
      {/* 古风四角金纹角饰 */}
      <span
        aria-hidden
        className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 rounded-tl-[6px] border-l-[1.5px] border-t-[1.5px] border-[#C9A45C]/55"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute right-2.5 top-2.5 h-3.5 w-3.5 rounded-tr-[6px] border-r-[1.5px] border-t-[1.5px] border-[#C9A45C]/55"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-2.5 left-2.5 h-3.5 w-3.5 rounded-bl-[6px] border-b-[1.5px] border-l-[1.5px] border-[#C9A45C]/55"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-2.5 right-2.5 h-3.5 w-3.5 rounded-br-[6px] border-b-[1.5px] border-r-[1.5px] border-[#C9A45C]/55"
      />
      {/* Minimal Top Switch */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#DED0BA] bg-[#F4ECE0]/85 p-0.5">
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
          </div>

          {sceneMode === "door-scene" ? (
            <div className="inline-flex rounded-xl border border-[#DFD1BC] bg-white/80 p-0.5">
              {DOOR_SCENE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onDoorVariantChange(opt.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                    doorVariant === opt.id
                      ? "bg-[#2E1A14] text-[#FAF5EC] shadow-xs"
                      : "text-[#6B5A4C] hover:text-[#1F1A17]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="inline-flex rounded-xl border border-[#DFD1BC] bg-white/80 p-0.5">
              {PRINT_SHEET_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onPrintVariantChange(opt.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                    printVariant === opt.id
                      ? "bg-[#2E1A14] text-[#FAF5EC] shadow-xs"
                      : "text-[#6B5A4C] hover:text-[#1F1A17]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1 text-xs text-[#8A796B] sm:inline-flex">
            <MousePointerClick className="h-3.5 w-3.5 text-[#B31B1B]/75" />
            <span>点击对联改字</span>
          </span>
          <div
            className="inline-flex rounded-xl border border-[#DFD1BC] bg-white/85 p-0.5"
            role="group"
            aria-label="繁简切换"
          >
            {(() => {
              const isSimplifiedOnly =
                config.fontStyle === "cao-quan" ||
                config.fontStyle === "xing-shu";
              return (
                <>
                  <button
                    type="button"
                    disabled={isSimplifiedOnly}
                    title={
                      isSimplifiedOnly ? "汉隶书与行书仅支持简体" : "切换为繁體"
                    }
                    onClick={() =>
                      onConfigChange({ ...config, scriptVariant: "traditional" })
                    }
                    className={`rounded-lg px-2 py-1 text-xs font-medium transition-all ${
                      isSimplifiedOnly
                        ? "cursor-not-allowed text-[#B5A798] opacity-50"
                        : config.scriptVariant === "traditional"
                          ? "bg-[#B31B1B] text-[#FAF5EC] shadow-xs"
                          : "text-[#6B5A4C] hover:text-[#1F1A17]"
                    }`}
                  >
                    繁
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onConfigChange({ ...config, scriptVariant: "simplified" })
                    }
                    className={`rounded-lg px-2 py-1 text-xs font-medium transition-all ${
                      isSimplifiedOnly || config.scriptVariant === "simplified"
                        ? "bg-[#B31B1B] text-[#FAF5EC] shadow-xs"
                        : "text-[#6B5A4C] hover:text-[#1F1A17]"
                    }`}
                  >
                    简
                  </button>
                </>
              );
            })()}
          </div>
          <button
            type="button"
            onClick={handleShufflePreset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD1BC] bg-white/90 px-3 py-1.5 text-xs font-medium text-[#4A3B31] transition-colors hover:border-[#B31B1B]/40 hover:text-[#B31B1B]"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>换一副</span>
          </button>
        </div>
      </div>

      {/* Hero Artwork Canvas + Clickable Hotspots + Floating Inline Editor */}
      <div
        className={`relative flex items-center justify-center overflow-hidden rounded-2xl p-2.5 ring-1 ring-black/8 transition-colors sm:p-5 ${
          sceneMode === "door-scene"
            ? doorVariant === "jiangnan-snow"
              ? "bg-[#EAE5DF]/80"
              : "bg-[#21100C]/90"
            : printVariant === "qingming"
              ? "bg-[#E7D8BC]/75"
              : "bg-[#F1E7D8]/65"
        }`}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setActiveRegion(null);
          }
        }}
      >
        {/* Frosted-Glass Ambient Side Fill (matches active scene) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <div
            className="h-full w-full scale-105 bg-cover bg-center blur-md saturate-120 transition-all duration-500"
            style={{
              backgroundImage: `url("${
                sceneMode === "door-scene"
                  ? (DOOR_SCENE_OPTIONS.find((opt) => opt.id === doorVariant)
                      ?.bgImage ?? "/images/door-jiangnan-snow.webp")
                  : (PRINT_SHEET_OPTIONS.find((opt) => opt.id === printVariant)
                      ?.bgImage ?? "/images/print-sheet-qingming.webp")
              }")`,
            }}
          />
          <div
            className={`absolute inset-0 backdrop-blur-[3px] transition-colors duration-500 ${
              sceneMode === "door-scene"
                ? doorVariant === "jiangnan-snow"
                  ? "bg-[#F6F1EA]/24"
                  : "bg-[#1D0E0A]/26"
                : printVariant === "qingming"
                  ? "bg-[#EADCC2]/24"
                  : "bg-[#F7F0E4]/24"
            }`}
          />
        </div>

        {/* Subtle Localized Snowfall (Jiangnan Snow scene only) */}
        {sceneMode === "door-scene" && doorVariant === "jiangnan-snow" && (
          <div
            aria-hidden
            className="gentle-snow-layer pointer-events-none absolute inset-0 z-[15] overflow-hidden"
          >
            {SNOW_FLAKES.map((flake, idx) => (
              <span
                key={idx}
                className="gentle-snow-flake"
                style={
                  {
                    left: `${flake.left}%`,
                    width: `${flake.size}px`,
                    height: `${flake.size}px`,
                    filter: flake.blur ? `blur(${flake.blur}px)` : undefined,
                    animationDuration: `${flake.duration}s`,
                    animationDelay: `${flake.delay}s`,
                    "--snow-opacity": flake.opacity,
                    "--snow-sway": `${flake.sway}px`,
                    "--snow-drift": `${flake.drift}px`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}

        {initialLoading && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#F1E7D8]/80 backdrop-blur-[1px]">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FAF5EC] px-4 py-1.5 text-xs font-medium text-[#4B3B30] shadow-md">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#B31B1B]" />
              <span>研墨渲染中…</span>
            </div>
          </div>
        )}

        {/* Tightly wrapped canvas container so percentage hotspots align 1:1 */}
        <div className="relative z-10 inline-block max-w-full">
          <canvas
            ref={canvasRef}
            onClick={() => setActiveRegion(null)}
            className={`block max-h-[560px] w-auto max-w-full rounded-lg shadow-[0_20px_50px_rgba(18,8,5,0.45)] ${
              sceneMode === "door-scene"
                ? "ring-1 ring-white/20"
                : "ring-1 ring-[#D4B684]/45"
            }`}
          />

          {/* Subtle River Water Shimmer (Qingming scroll only, stays between couplets) */}
          {!initialLoading &&
            sceneMode === "print-sheet" &&
            printVariant === "qingming" && (
              <div
                aria-hidden
                className="qingming-water-layer pointer-events-none absolute bottom-[6%] left-[28%] right-[28%] top-[56%] overflow-hidden"
              >
                {QINGMING_RIPPLES.map((ripple, idx) => (
                  <span
                    key={idx}
                    className="qingming-ripple"
                    style={
                      {
                        top: `${ripple.top}%`,
                        left: `${ripple.left}%`,
                        width: `${ripple.width}%`,
                        height: `${ripple.height}px`,
                        animationDuration: `${ripple.duration}s`,
                        animationDelay: `${ripple.delay}s`,
                        "--ripple-opacity": ripple.opacity,
                        "--ripple-shift": `${ripple.shift}px`,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
            )}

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
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {FONT_STYLE_OPTIONS.map((font) => {
              const active = config.fontStyle === font.id;
              return (
                <button
                  key={font.id}
                  type="button"
                  title={font.name}
                  onClick={() => {
                    const isSimplifiedOnly =
                      font.id === "cao-quan" || font.id === "xing-shu";
                    onConfigChange({
                      ...config,
                      fontStyle: font.id,
                      scriptVariant: isSimplifiedOnly
                        ? "simplified"
                        : config.scriptVariant,
                    });
                  }}
                  className={`flex items-center justify-center rounded-xl border px-1.5 py-2.5 text-center transition-all ${
                    active
                      ? "border-[#B31B1B] bg-[#B31B1B]/5"
                      : "border-[#E6D9C5] bg-white hover:border-[#CCA872]"
                  }`}
                >
                  <p
                    className="w-full whitespace-nowrap text-center text-[15px] font-semibold leading-tight text-[#1F1A17] sm:text-base"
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

      {/* Primary Actions: Share Link + 9:16 Wallpaper + HD Save */}
      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DFD1BC] bg-white/95 px-4 py-2.5 text-sm font-medium text-[#4A3B31] shadow-2xs transition-colors hover:border-[#B31B1B]/40 hover:text-[#B31B1B]"
          >
            {shareCopied ? (
              <>
                <Check className="h-4 w-4 text-[#B31B1B]" />
                <span className="text-[#B31B1B]">已复制链接</span>
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" />
                <span>分享链接</span>
              </>
            )}
          </button>
          <button
            type="button"
            disabled={exportingWallpaper}
            onClick={handleDownloadWallpaper}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D4B684] bg-[#FAF4E8] px-4 py-2.5 text-sm font-medium text-[#5C3A20] shadow-2xs transition-colors hover:border-[#B31B1B]/45 hover:bg-[#F5EBD7] disabled:opacity-60"
          >
            {exportingWallpaper ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#B31B1B]" />
            ) : (
              <Smartphone className="h-4 w-4 text-[#B31B1B]" />
            )}
            <span>手机壁纸</span>
          </button>
        </div>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#B31B1B] px-5 py-2.5 text-sm font-semibold text-[#FFF8EE] shadow-sm transition-colors hover:bg-[#991515] sm:w-auto"
        >
          <Download className="h-4 w-4" />
          <span>保存高清图片</span>
        </button>
      </div>

      {/* WeChat / iOS Long-Press Save Modal */}
      {saveModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={saveModal.title}
          onClick={() => setSaveModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-sm flex-col items-center rounded-2xl border border-[#DFCBB0] bg-[#FFFDF9] p-4 shadow-2xl"
          >
            <div className="mb-3 flex w-full items-center justify-between gap-2">
              <p className="text-sm font-semibold text-[#2E241E]">
                {saveModal.title}
              </p>
              <button
                type="button"
                aria-label="关闭保存弹窗"
                onClick={() => setSaveModal(null)}
                className="rounded-lg p-1 text-[#7D6E62] hover:bg-[#EFE5D4] hover:text-[#1F1A17]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex w-full items-center justify-center overflow-hidden rounded-xl bg-[#F4ECE0]/80 p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={saveModal.dataUrl}
                alt={saveModal.title}
                style={{ WebkitTouchCallout: "default" }}
                className="max-h-[62vh] w-auto max-w-full select-auto rounded-lg shadow-md"
              />
            </div>

            <p className="mt-2.5 text-center text-xs text-[#7A6A5D]">
              微信或手机端请<span className="font-semibold text-[#B31B1B]">长按上方图片</span>选择「保存到手机」
            </p>

            <div className="mt-3 flex w-full items-center justify-between gap-2">
              <a
                href={saveModal.dataUrl}
                download={saveModal.filename}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-[#DFD1BC] bg-white py-2 text-xs font-medium text-[#5A4B3F] hover:border-[#B31B1B]/40 hover:text-[#B31B1B]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>直接下载</span>
              </a>
              <button
                type="button"
                onClick={() => setSaveModal(null)}
                className="flex-1 rounded-xl bg-[#1F1A17] py-2 text-xs font-medium text-[#FAF5EC] hover:bg-[#3A302B]"
              >
                完成
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
