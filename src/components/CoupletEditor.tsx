"use client";

import { useState } from "react";
import {
  ArrowLeftRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Stamp,
} from "lucide-react";
import {
  BORDER_STYLE_OPTIONS,
  COUPLET_PRESETS,
  DEFAULT_COUPLET_CONFIG,
  FONT_STYLE_OPTIONS,
  INK_COLOR_OPTIONS,
  PAPER_STYLE_OPTIONS,
} from "@/data/couplets";
import type {
  CoupletConfig,
  CoupletPreset,
  FuStyleId,
} from "@/types/chunlian";

interface CoupletEditorProps {
  config: CoupletConfig;
  onChange: (next: CoupletConfig) => void;
}

type EditorTab = "text" | "style" | "seal";

const PRESET_CATEGORIES = [
  "全部",
  "丁未羊年",
  "经典迎春",
  "书香雅居",
  "乔迁纳福",
  "商铺兴隆",
] as const;

export function CoupletEditor({ config, onChange }: CoupletEditorProps) {
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<EditorTab>("text");
  const [selectedCategory, setSelectedCategory] =
    useState<(typeof PRESET_CATEGORIES)[number]>("全部");

  const update = <K extends keyof CoupletConfig>(
    key: K,
    value: CoupletConfig[K]
  ) => {
    onChange({ ...config, [key]: value });
  };

  const applyPreset = (preset: CoupletPreset) => {
    onChange({
      ...config,
      upperLine: preset.upperLine,
      lowerLine: preset.lowerLine,
      horizontalScroll: preset.horizontalScroll,
      fontStyle: preset.recommendedFont,
    });
  };

  const filteredPresets =
    selectedCategory === "全部"
      ? COUPLET_PRESETS
      : COUPLET_PRESETS.filter((p) => p.category === selectedCategory);

  return (
    <section className="rounded-2xl border border-[#E2D4BF]/85 bg-[#FCF9F3]/85 shadow-[0_6px_24px_rgba(68,42,24,0.05)] backdrop-blur-md">
      {/* Collapsed Summary Toggle Bar */}
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-[#F7F1E6]/70 rounded-2xl"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#B31B1B]/10 text-[#B31B1B]">
            <SlidersHorizontal className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#1F1A17]">
              自定义联句、纸墨与落款印章
            </p>
            <p className="mt-0.5 text-xs text-[#7D6E62]">
              当前：{config.upperLine} · {config.lowerLine}（横批「
              {config.horizontalScroll}」）
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#DFD1BC] bg-white px-3 py-1.5 text-xs font-medium text-[#5A4C42]">
          <span>{expanded ? "收起" : "展开编辑"}</span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </span>
      </button>

      {/* Expanded Studio Controls */}
      {expanded && (
        <div className="border-t border-[#EAE0CE]">
          <div className="flex items-center justify-between border-b border-[#EAE0CE] px-4 pt-2.5">
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setActiveTab("text")}
                className={`inline-flex items-center gap-1.5 rounded-t-xl px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === "text"
                    ? "border border-b-0 border-[#E2D4BF] bg-[#FFFDF9] text-[#B31B1B]"
                    : "text-[#6B5D52] hover:text-[#1F1A17]"
                }`}
              >
                <BookOpen className="h-4 w-4" />
                <span>文案与联库</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("style")}
                className={`inline-flex items-center gap-1.5 rounded-t-xl px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === "style"
                    ? "border border-b-0 border-[#E2D4BF] bg-[#FFFDF9] text-[#B31B1B]"
                    : "text-[#6B5D52] hover:text-[#1F1A17]"
                }`}
              >
                <Palette className="h-4 w-4" />
                <span>书体与纸墨</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("seal")}
                className={`inline-flex items-center gap-1.5 rounded-t-xl px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === "seal"
                    ? "border border-b-0 border-[#E2D4BF] bg-[#FFFDF9] text-[#B31B1B]"
                    : "text-[#6B5D52] hover:text-[#1F1A17]"
                }`}
              >
                <Stamp className="h-4 w-4" />
                <span>落款印章</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onChange(DEFAULT_COUPLET_CONFIG)}
              className="mb-1 inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-[#7D6E62] hover:bg-[#F2E9D8] hover:text-[#1F1A17]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>重置默认</span>
            </button>
          </div>

          <div className="rounded-b-2xl bg-[#FFFDF9] p-4 sm:p-6">
            {activeTab === "text" && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* Left: Inputs */}
                <div className="space-y-3.5">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-[#5A4C42]">
                        上联
                      </span>
                      <input
                        type="text"
                        maxLength={12}
                        value={config.upperLine}
                        onChange={(e) => update("upperLine", e.target.value)}
                        className="w-full rounded-xl border border-[#DFD1BC] bg-white px-3 py-2 text-sm text-[#1F1A17] outline-none focus:border-[#B31B1B]"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-[#5A4C42]">
                        下联
                      </span>
                      <input
                        type="text"
                        maxLength={12}
                        value={config.lowerLine}
                        onChange={(e) => update("lowerLine", e.target.value)}
                        className="w-full rounded-xl border border-[#DFD1BC] bg-white px-3 py-2 text-sm text-[#1F1A17] outline-none focus:border-[#B31B1B]"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-[#5A4C42]">
                        横批
                      </span>
                      <input
                        type="text"
                        maxLength={6}
                        value={config.horizontalScroll}
                        onChange={(e) =>
                          update("horizontalScroll", e.target.value)
                        }
                        className="w-full rounded-xl border border-[#DFD1BC] bg-white px-3 py-2 text-sm text-[#1F1A17] outline-none focus:border-[#B31B1B]"
                      />
                    </label>

                    <div>
                      <span className="mb-1 block text-xs font-medium text-[#5A4C42]">
                        门心福字
                      </span>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          maxLength={1}
                          value={config.fuChar}
                          onChange={(e) => update("fuChar", e.target.value)}
                          disabled={config.fuStyle === "none"}
                          className="w-11 rounded-xl border border-[#DFD1BC] bg-white px-2 py-1.5 text-center text-sm font-semibold text-[#B31B1B] outline-none disabled:opacity-45"
                        />
                        <div className="grid flex-1 grid-cols-3 gap-1 rounded-xl border border-[#DFD1BC] bg-[#F7F1E6] p-1">
                          {(
                            [
                              { id: "upright", label: "正贴" },
                              { id: "inverted", label: "倒贴" },
                              { id: "none", label: "不贴" },
                            ] as { id: FuStyleId; label: string }[]
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => update("fuStyle", opt.id)}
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
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[#EAE0CE] bg-[#F9F4EB] px-3.5 py-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3D3129]">
                      <ArrowLeftRight className="h-3.5 w-3.5 text-[#B31B1B]" />
                      张贴方向
                    </span>
                    <div className="flex rounded-lg border border-[#DECDB6] bg-white p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() => update("layoutDirection", "traditional")}
                        className={`rounded-md px-2.5 py-1 font-medium ${
                          config.layoutDirection === "traditional"
                            ? "bg-[#B31B1B] text-white"
                            : "text-[#635449]"
                        }`}
                      >
                        传统右起
                      </button>
                      <button
                        type="button"
                        onClick={() => update("layoutDirection", "modern")}
                        className={`rounded-md px-2.5 py-1 font-medium ${
                          config.layoutDirection === "modern"
                            ? "bg-[#B31B1B] text-white"
                            : "text-[#635449]"
                        }`}
                      >
                        现代左起
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right: Presets */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                          selectedCategory === cat
                            ? "bg-[#1F1A17] text-[#FAF5EC]"
                            : "bg-[#F3ECE0] text-[#5D5046] hover:bg-[#E7DAC5]"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="grid max-h-52 grid-cols-1 gap-2 overflow-y-auto pr-1">
                    {filteredPresets.map((preset) => {
                      const isActive =
                        config.upperLine === preset.upperLine &&
                        config.lowerLine === preset.lowerLine;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => applyPreset(preset)}
                          className={`rounded-xl border px-3 py-2 text-left transition-all ${
                            isActive
                              ? "border-[#B31B1B] bg-[#B31B1B]/5"
                              : "border-[#E8DCC9] bg-white hover:border-[#CFA66D]"
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#B31B1B]">
                              【{preset.horizontalScroll}】
                            </span>
                            <span className="text-[11px] text-[#8A7B6D]">
                              {preset.category}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#3C312B]">
                            {preset.upperLine} / {preset.lowerLine}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "style" && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {FONT_STYLE_OPTIONS.map((font) => {
                    const active = config.fontStyle === font.id;
                    return (
                      <button
                        key={font.id}
                        type="button"
                        onClick={() => update("fontStyle", font.id)}
                        className={`flex items-center gap-3 rounded-xl border p-2.5 text-left transition-all ${
                          active
                            ? "border-[#B31B1B] bg-[#B31B1B]/5"
                            : "border-[#E6D9C5] bg-white hover:border-[#CCA872]"
                        }`}
                      >
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#B31B1B] text-xl text-[#FCE8B2]"
                          style={{ fontFamily: font.fontFamily }}
                        >
                          春
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#1F1A17]">
                            {font.name}
                          </p>
                          <p className="truncate text-[11px] text-[#7D6E62]">
                            {font.badge}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#2E241E]">
                      纸张底纹
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {PAPER_STYLE_OPTIONS.map((paper) => (
                        <button
                          key={paper.id}
                          type="button"
                          onClick={() => update("paperStyle", paper.id)}
                          className={`rounded-lg border px-2.5 py-2 text-xs font-medium ${
                            config.paperStyle === paper.id
                              ? "border-[#B31B1B] bg-[#B31B1B]/5 text-[#B31B1B]"
                              : "border-[#E6D9C5] bg-white text-[#473B33]"
                          }`}
                        >
                          {paper.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#2E241E]">
                      墨色选择
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {INK_COLOR_OPTIONS.map((ink) => (
                        <button
                          key={ink.id}
                          type="button"
                          onClick={() => update("inkColor", ink.id)}
                          className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                            config.inkColor === ink.id
                              ? "border-[#B31B1B] bg-[#B31B1B]/5 text-[#B31B1B]"
                              : "border-[#E6D9C5] bg-white text-[#473B33]"
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-black/15"
                            style={{ backgroundColor: ink.swatch }}
                          />
                          <span>{ink.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#2E241E]">
                      边框纹饰
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {BORDER_STYLE_OPTIONS.map((border) => (
                        <button
                          key={border.id}
                          type="button"
                          onClick={() => update("borderStyle", border.id)}
                          className={`rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium ${
                            config.borderStyle === border.id
                              ? "border-[#B31B1B] bg-[#B31B1B]/5 text-[#B31B1B]"
                              : "border-[#E6D9C5] bg-white text-[#473B33]"
                          }`}
                        >
                          {border.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "seal" && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-[#5A4C42]">
                    下联落款文字（最多 8 字）
                  </span>
                  <input
                    type="text"
                    maxLength={8}
                    value={config.signatureText}
                    onChange={(e) => update("signatureText", e.target.value)}
                    placeholder="如：丁未新春敬书"
                    className="w-full rounded-xl border border-[#DFD1BC] bg-white px-3 py-2 text-sm text-[#1F1A17] outline-none focus:border-[#B31B1B]"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-[#5A4C42]">
                    印章文字（1–4 字）
                  </span>
                  <input
                    type="text"
                    maxLength={4}
                    disabled={!config.showSeal}
                    value={config.sealText}
                    onChange={(e) => update("sealText", e.target.value)}
                    placeholder="如：麦芽糖"
                    className="w-full rounded-xl border border-[#DFD1BC] bg-white px-3 py-2 text-sm text-[#1F1A17] outline-none focus:border-[#B31B1B] disabled:opacity-45"
                  />
                </label>

                <div className="flex items-end">
                  <div className="flex w-full items-center justify-between rounded-xl border border-[#DFD1BC] bg-white px-3.5 py-2">
                    <span className="text-xs font-medium text-[#1F1A17]">
                      加盖篆刻朱印
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={config.showSeal}
                      onClick={() => update("showSeal", !config.showSeal)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                        config.showSeal ? "bg-[#B31B1B]" : "bg-[#D5C9B8]"
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                          config.showSeal ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
