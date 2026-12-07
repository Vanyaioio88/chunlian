"use client";

import { useState } from "react";
import {
  BookOpen,
  RotateCcw,
  Stamp,
} from "lucide-react";
import {
  COUPLET_PRESETS,
  DEFAULT_COUPLET_CONFIG,
} from "@/data/couplets";
import type {
  CoupletConfig,
  CoupletPreset,
  FuStyleId,
  LayoutDirection,
} from "@/types/chunlian";

interface CoupletEditorProps {
  config: CoupletConfig;
  onChange: (next: CoupletConfig) => void;
}

type EditorTab = "text" | "seal";

const PRESET_CATEGORIES = [
  "全部",
  "丁未羊年",
  "经典迎春",
  "平安喜乐",
  "新潮逗趣",
  "书香雅居",
  "乔迁纳福",
  "商铺兴隆",
] as const;

export function CoupletEditor({ config, onChange }: CoupletEditorProps) {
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
    const isSimplifiedOnly =
      preset.recommendedFont === "cao-quan" ||
      preset.recommendedFont === "xing-shu";
    onChange({
      ...config,
      upperLine: preset.upperLine,
      lowerLine: preset.lowerLine,
      horizontalScroll: preset.horizontalScroll,
      fontStyle: preset.recommendedFont,
      scriptVariant: isSimplifiedOnly ? "simplified" : config.scriptVariant,
    });
  };

  const filteredPresets =
    selectedCategory === "全部"
      ? COUPLET_PRESETS
      : COUPLET_PRESETS.filter((p) => p.category === selectedCategory);

  return (
    <section className="rounded-2xl border border-[#E2D4BF]/85 bg-[#FCF9F3]/82 shadow-[0_14px_40px_-28px_rgba(92,58,32,0.35)] backdrop-blur-md">
      {/* Studio Controls */}
      <div>
          <div className="flex items-center justify-between border-b border-[#EAE0CE] px-4 pt-2.5">
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setActiveTab("text")}
                className={`inline-flex items-center gap-1.5 rounded-t-xl px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === "text"
                    ? "border border-b-0 border-[#E2D4BF] bg-[#FFFDF9]/90 text-[#B31B1B]"
                    : "text-[#6B5D52] hover:text-[#1F1A17]"
                }`}
              >
                <BookOpen className="h-4 w-4" />
                <span>文案与联库</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("seal")}
                className={`inline-flex items-center gap-1.5 rounded-t-xl px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === "seal"
                    ? "border border-b-0 border-[#E2D4BF] bg-[#FFFDF9]/90 text-[#B31B1B]"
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

          <div className="rounded-b-2xl bg-[#FFFDF9]/85 p-4 sm:p-5">
            {activeTab === "text" && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Left: Inputs */}
                <div className="space-y-3.5 rounded-2xl border border-[#EAE0CE] bg-[#FAF5EC]/75 p-4">
                  <p className="text-sm font-semibold text-[#1F1A17]">
                    写对联
                  </p>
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
                      福字
                    </span>
                    <div className="flex flex-wrap items-center gap-5 rounded-xl border border-[#DFD1BC] bg-white px-3.5 py-2">
                      {(
                        [
                          { id: "upright", label: "正贴" },
                          { id: "inverted", label: "倒贴" },
                          { id: "none", label: "不贴" },
                        ] as { id: FuStyleId; label: string }[]
                      ).map((opt) => (
                        <label
                          key={opt.id}
                          className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#5A4C42]"
                        >
                          <input
                            type="radio"
                            name="fuStyle"
                            value={opt.id}
                            checked={config.fuStyle === opt.id}
                            onChange={() => update("fuStyle", opt.id)}
                            className="h-3.5 w-3.5 accent-[#B31B1B]"
                          />
                          <span>{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <span className="mb-1 block text-xs font-medium text-[#5A4C42]">
                        张贴方向
                      </span>
                      <div className="flex items-center gap-4 rounded-xl border border-[#DFD1BC] bg-white px-3 py-2">
                        {(
                          [
                            { id: "traditional", label: "传统右起" },
                            { id: "modern", label: "现代左起" },
                          ] as { id: LayoutDirection; label: string }[]
                        ).map((opt) => (
                          <label
                            key={opt.id}
                            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#5A4C42]"
                          >
                            <input
                              type="radio"
                              name="layoutDirection"
                              value={opt.id}
                              checked={config.layoutDirection === opt.id}
                              onChange={() => update("layoutDirection", opt.id)}
                              className="h-3.5 w-3.5 accent-[#B31B1B]"
                            />
                            <span>{opt.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="mb-1 flex items-center gap-1.5 text-xs font-medium text-[#5A4C42]">
                        <span>字形繁简</span>
                        {(config.fontStyle === "cao-quan" ||
                          config.fontStyle === "xing-shu") && (
                          <span className="text-[11px] font-normal text-[#9A8978]">
                            （当前书体仅简体）
                          </span>
                        )}
                      </span>
                      <div className="flex items-center gap-4 rounded-xl border border-[#DFD1BC] bg-white px-3 py-2">
                        {(
                          [
                            { id: "traditional", label: "繁體" },
                            { id: "simplified", label: "简体" },
                          ] as const
                        ).map((opt) => {
                          const isSimplifiedOnly =
                            config.fontStyle === "cao-quan" ||
                            config.fontStyle === "xing-shu";
                          const isDisabled =
                            isSimplifiedOnly && opt.id === "traditional";
                          const isChecked = isSimplifiedOnly
                            ? opt.id === "simplified"
                            : config.scriptVariant === opt.id;
                          return (
                            <label
                              key={opt.id}
                              className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium ${
                                isDisabled
                                  ? "cursor-not-allowed text-[#B5A798] opacity-55"
                                  : "cursor-pointer text-[#5A4C42]"
                              }`}
                            >
                              <input
                                type="radio"
                                name="scriptVariant"
                                value={opt.id}
                                disabled={isDisabled}
                                checked={isChecked}
                                onChange={() => update("scriptVariant", opt.id)}
                                className="h-3.5 w-3.5 accent-[#B31B1B] disabled:cursor-not-allowed"
                              />
                              <span>{opt.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: Presets */}
                <div className="space-y-2.5 rounded-2xl border border-[#E7DAC5] bg-[#F7F0E3]/70 p-4">
                  <p className="text-sm font-semibold text-[#1F1A17]">
                    对联推荐
                  </p>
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
                              横批：{preset.horizontalScroll}
                            </span>
                            <span className="text-[11px] text-[#8A7B6D]">
                              {preset.category}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs leading-5 text-[#3C312B]">
                            <span className="text-[#8A7B6D]">上联：</span>
                            {preset.upperLine}
                            <span className="mx-1.5 text-[#D8C8B2]">|</span>
                            <span className="text-[#8A7B6D]">下联：</span>
                            {preset.lowerLine}
                          </p>
                        </button>
                      );
                    })}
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
    </section>
  );
}
