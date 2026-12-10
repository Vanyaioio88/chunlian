import * as OpenCC from "opencc-js";
import {
  BORDER_STYLE_OPTIONS,
  DEFAULT_COUPLET_CONFIG,
  FONT_STYLE_OPTIONS,
  INK_COLOR_OPTIONS,
  PAPER_STYLE_OPTIONS,
} from "@/data/couplets";
import type {
  BorderStyleId,
  CalligraphyStyleId,
  CoupletConfig,
  DoorSceneVariant,
  FuStyleId,
  InkColorId,
  LayoutDirection,
  PaperStyleId,
  PreviewSceneMode,
  PrintSheetVariant,
  ScriptVariant,
} from "@/types/chunlian";

let toTraditionalConverter: ((text: string) => string) | null = null;
let toSimplifiedConverter: ((text: string) => string) | null = null;

function getToTraditional(): (text: string) => string {
  if (!toTraditionalConverter) {
    toTraditionalConverter = OpenCC.Converter({ from: "cn", to: "t" });
  }
  return toTraditionalConverter;
}

function getToSimplified(): (text: string) => string {
  if (!toSimplifiedConverter) {
    toSimplifiedConverter = OpenCC.Converter({ from: "t", to: "cn" });
  }
  return toSimplifiedConverter;
}

export function formatCoupletScript(
  text: string,
  variant: ScriptVariant
): string {
  if (!text) return text;
  try {
    return variant === "traditional"
      ? getToTraditional()(text)
      : getToSimplified()(text);
  } catch {
    return text;
  }
}

export interface ShareableCoupletState {
  config: CoupletConfig;
  sceneMode: PreviewSceneMode;
  doorVariant: DoorSceneVariant;
  printVariant: PrintSheetVariant;
}

const VALID_FONTS = new Set<CalligraphyStyleId>(
  FONT_STYLE_OPTIONS.map((o) => o.id)
);
const VALID_PAPERS = new Set<PaperStyleId>(
  PAPER_STYLE_OPTIONS.map((o) => o.id)
);
const VALID_INKS = new Set<InkColorId>(INK_COLOR_OPTIONS.map((o) => o.id));
const VALID_BORDERS = new Set<BorderStyleId>(
  BORDER_STYLE_OPTIONS.map((o) => o.id)
);
const VALID_FU = new Set<FuStyleId>(["upright", "inverted", "none"]);
const VALID_SCRIPTS = new Set<ScriptVariant>(["traditional", "simplified"]);
const VALID_DIRS = new Set<LayoutDirection>(["traditional", "modern"]);
const VALID_DOORS = new Set<DoorSceneVariant>([
  "jiangnan-snow",
  "palace",
  "courtyard",
]);
const VALID_PRINTS = new Set<PrintSheetVariant>([
  "qingming",
  "brocade",
  "shanshui",
]);

export function parseShareParams(
  search: string
): Partial<ShareableCoupletState> | null {
  if (!search || search.length <= 1) return null;
  const params = new URLSearchParams(search);
  const hasAny =
    params.has("u") ||
    params.has("l") ||
    params.has("h") ||
    params.has("f") ||
    params.has("m") ||
    params.has("v");
  if (!hasAny) return null;

  const config: CoupletConfig = { ...DEFAULT_COUPLET_CONFIG };

  const u = params.get("u")?.trim();
  if (u) config.upperLine = u.slice(0, 12);
  const l = params.get("l")?.trim();
  if (l) config.lowerLine = l.slice(0, 12);
  const h = params.get("h")?.trim();
  if (h) config.horizontalScroll = h.slice(0, 6);

  const f = params.get("f") as CalligraphyStyleId | null;
  if (f && VALID_FONTS.has(f)) config.fontStyle = f;

  const sc = params.get("sc") as ScriptVariant | null;
  if (sc && VALID_SCRIPTS.has(sc)) config.scriptVariant = sc;
  if (config.fontStyle === "cao-quan" || config.fontStyle === "xing-shu") {
    config.scriptVariant = "simplified";
  }

  const p = params.get("p") as PaperStyleId | null;
  if (p && VALID_PAPERS.has(p)) config.paperStyle = p;

  const i = params.get("i") as InkColorId | null;
  if (i && VALID_INKS.has(i)) config.inkColor = i;

  const b = params.get("b") as BorderStyleId | null;
  if (b && VALID_BORDERS.has(b)) config.borderStyle = b;

  const fu = params.get("fu") as FuStyleId | null;
  if (fu && VALID_FU.has(fu)) config.fuStyle = fu;

  const fc = params.get("fc")?.trim();
  if (fc) config.fuChar = Array.from(fc)[0] ?? "福";

  const dir = params.get("dir") as LayoutDirection | null;
  if (dir && VALID_DIRS.has(dir)) config.layoutDirection = dir;

  const result: Partial<ShareableCoupletState> = { config };

  const m = params.get("m");
  if (m === "door-scene" || m === "print-sheet") {
    result.sceneMode = m;
  }

  const v = params.get("v");
  if (v) {
    if (
      result.sceneMode === "print-sheet" &&
      VALID_PRINTS.has(v as PrintSheetVariant)
    ) {
      result.printVariant = v as PrintSheetVariant;
    } else if (VALID_DOORS.has(v as DoorSceneVariant)) {
      result.doorVariant = v as DoorSceneVariant;
    } else if (VALID_PRINTS.has(v as PrintSheetVariant)) {
      result.printVariant = v as PrintSheetVariant;
    }
  }

  return result;
}

export function buildShareUrl(state: ShareableCoupletState): string {
  const { config, sceneMode, doorVariant, printVariant } = state;
  const params = new URLSearchParams();
  params.set("u", config.upperLine.trim());
  params.set("l", config.lowerLine.trim());
  params.set("h", config.horizontalScroll.trim());
  params.set("f", config.fontStyle);
  params.set("sc", config.scriptVariant);
  params.set("p", config.paperStyle);
  params.set("i", config.inkColor);
  params.set("b", config.borderStyle);
  params.set("fu", config.fuStyle);
  if (config.fuChar && config.fuChar !== "福") {
    params.set("fc", config.fuChar);
  }
  if (config.layoutDirection !== "traditional") {
    params.set("dir", config.layoutDirection);
  }
  params.set("m", sceneMode);
  params.set("v", sceneMode === "door-scene" ? doorVariant : printVariant);

  const base =
    typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}`
      : "/";
  return `${base}?${params.toString()}`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea copy (needed in WeChat iOS)
    }
  }
  if (typeof document === "undefined") return false;
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function shouldUseLongPressSaveModal(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return /MicroMessenger|QQ\/|Weibo|iPhone|iPad|iPod/i.test(ua);
}
