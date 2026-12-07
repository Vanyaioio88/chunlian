import * as OpenCC from "opencc-js";
import type { ScriptVariant } from "@/types/chunlian";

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
