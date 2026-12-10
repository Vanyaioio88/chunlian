import {
  COUPLET_PRESETS,
  DEFAULT_COUPLET_CONFIG,
  FONT_STYLE_OPTIONS,
  INK_COLOR_OPTIONS,
  PAPER_STYLE_OPTIONS,
  type InkColorOption,
  type PaperStyleOption,
} from "@/data/couplets";
import { formatCoupletScript } from "@/lib/chinese-script";
import type {
  BorderStyleId,
  CalligraphyStyleId,
  CoupletConfig,
  DoorSceneVariant,
  PreviewSceneMode,
  PrintSheetVariant,
  ScriptVariant,
} from "@/types/chunlian";

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const loadedFontPromises = new Map<string, Promise<void>>();

const LOCAL_FONT_URLS: Record<string, string> = {
  AlimamaDaoLiTiCore: "/fonts/AlimamaDaoLiTi-core.woff2",
  MaShanZhengCore: "/fonts/MaShanZheng-core.woff2",
  LXGWWenKaiGBLiteCore: "/fonts/LXGWWenKaiGBLite-core.woff2",
  AlimamaDaoLiTi: "/fonts/AlimamaDaoLiTi.woff2",
  MaShanZheng: "/fonts/MaShanZheng-Regular.woff2",
  LXGWWenKaiGBLite: "/fonts/LXGWWenKaiGBLite-Regular.woff2",
};

let cachedCoreCharSet: Set<string> | null = null;

function getCoreCharSet(): Set<string> {
  if (cachedCoreCharSet) return cachedCoreCharSet;
  const set = new Set<string>();
  const add = (str: string) => {
    for (const ch of Array.from(str)) set.add(ch);
    for (const ch of Array.from(formatCoupletScript(str, "traditional"))) {
      set.add(ch);
    }
    for (const ch of Array.from(formatCoupletScript(str, "simplified"))) {
      set.add(ch);
    }
  };
  add(DEFAULT_COUPLET_CONFIG.upperLine);
  add(DEFAULT_COUPLET_CONFIG.lowerLine);
  add(DEFAULT_COUPLET_CONFIG.horizontalScroll);
  add(DEFAULT_COUPLET_CONFIG.fuChar);
  add(DEFAULT_COUPLET_CONFIG.signatureText);
  add(DEFAULT_COUPLET_CONFIG.sealText);
  for (const p of COUPLET_PRESETS) {
    add(p.upperLine);
    add(p.lowerLine);
    add(p.horizontalScroll);
  }
  add(
    "春夏秋冬梅兰竹菊福禄寿喜财安康乐吉瑞祥和兴旺发达顺遂平安如意美满团圆家国天下山河岁月年丰人寿花开富贵竹报平安马到成功龙马精神金蛇狂舞玉兔迎春吉羊纳福鸿运当头步步高升事事顺心心想事成万事如意恭喜发财大吉大利招财进宝日进斗金生意兴隆财源广进前程似锦学业有成身体健康笑口常开阖家欢乐五福临门紫气东来春回大地万象更新辞旧迎新岁序更新丙午丁未戊申己酉庚戌辛亥壬子癸丑甲寅乙卯丙辰丁巳一二三四五六七八九十百千万亿麦芽糖"
  );
  cachedCoreCharSet = set;
  return set;
}

function needsFullFont(sampleText?: string): boolean {
  if (!sampleText) return false;
  const core = getCoreCharSet();
  for (const ch of Array.from(sampleText)) {
    if (/\s/.test(ch)) continue;
    if (/[\u4e00-\u9fff]/.test(ch) && !core.has(ch)) {
      return true;
    }
  }
  return false;
}

async function loadLocalFontOnce(family: string): Promise<void> {
  const url = LOCAL_FONT_URLS[family];
  if (!url) return;
  const existing = loadedFontPromises.get(family);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const alreadyLoaded = Array.from(document.fonts).some(
        (f) => f.family.replace(/['"]/g, "") === family && f.status === "loaded"
      );
      if (!alreadyLoaded) {
        const face = new FontFace(family, `url(${url})`, { weight: "100 900" });
        const loaded = await face.load();
        document.fonts.add(loaded);
      }
      await document.fonts.load(`400 48px "${family}"`);
    } catch {
      loadedFontPromises.delete(family);
    }
  })();

  loadedFontPromises.set(family, promise);
  return promise;
}

export async function ensureCalligraphyFontsLoaded(
  fontStyle?: CalligraphyStyleId,
  sampleText?: string
): Promise<void> {
  if (typeof window === "undefined") return;

  try {
    const coreFamily =
      fontStyle === "cao-quan"
        ? "AlimamaDaoLiTiCore"
        : fontStyle === "xing-shu"
          ? "MaShanZhengCore"
          : "LXGWWenKaiGBLiteCore";
    const fullFamily =
      fontStyle === "cao-quan"
        ? "AlimamaDaoLiTi"
        : fontStyle === "xing-shu"
          ? "MaShanZheng"
          : "LXGWWenKaiGBLite";

    // 先秒级加载 ~230KB 核心子集；仅当用户输入了生僻/自定义字时才按需加载完整字库
    await loadLocalFontOnce(coreFamily);
    if (needsFullFont(sampleText)) {
      await loadLocalFontOnce(fullFamily);
    }
  } catch {
    // Fallback fonts will still render gracefully
  }
}

function getFontMeta(fontStyle: CalligraphyStyleId) {
  return (
    FONT_STYLE_OPTIONS.find((f) => f.id === fontStyle) ?? FONT_STYLE_OPTIONS[0]
  );
}

function getPaperMeta(paperStyle: CoupletConfig["paperStyle"]): PaperStyleOption {
  return (
    PAPER_STYLE_OPTIONS.find((p) => p.id === paperStyle) ?? PAPER_STYLE_OPTIONS[0]
  );
}

function getInkMeta(inkColor: CoupletConfig["inkColor"]): InkColorOption {
  return (
    INK_COLOR_OPTIONS.find((i) => i.id === inkColor) ?? INK_COLOR_OPTIONS[0]
  );
}

function drawXuanPaperBase(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  paper: PaperStyleOption,
  seedOffset: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // Base crimson gradient
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, paper.gradientTop);
  grad.addColorStop(0.5, paper.baseColor);
  grad.addColorStop(1, paper.gradientBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  const rand = mulberry32(seedOffset + paper.id.length * 97);

  // Subtle Xuan paper fibers
  const fiberCount = Math.floor((w * h) / 1400);
  ctx.lineWidth = 0.8;
  for (let i = 0; i < fiberCount; i++) {
    const fx = x + rand() * w;
    const fy = y + rand() * h;
    const len = 6 + rand() * 18;
    const angle = rand() * Math.PI;
    ctx.strokeStyle =
      rand() > 0.5 ? "rgba(255, 225, 200, 0.045)" : "rgba(65, 5, 5, 0.07)";
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + Math.cos(angle) * len, fy + Math.sin(angle) * len);
    ctx.stroke();
  }

  // Optional imperial auspicious geometric dark pattern
  if (paper.hasDarkPattern) {
    ctx.strokeStyle = "rgba(75, 5, 5, 0.22)";
    ctx.lineWidth = 1.2;
    const cell = 56;
    for (let py = y - cell; py < y + h + cell; py += cell) {
      for (let px = x - cell; px < x + w + cell; px += cell) {
        ctx.beginPath();
        ctx.arc(px + cell / 2, py + cell / 2, cell * 0.34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(px, py, cell * 0.18, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  // Gold foil speckles (洒金)
  if (paper.hasGoldSpeckles) {
    const count = Math.floor(((w * h) / 2200) * paper.speckleDensity);
    for (let i = 0; i < count; i++) {
      const gx = x + rand() * w;
      const gy = y + rand() * h;
      const r = 0.9 + rand() * 3.1;
      const alpha = 0.28 + rand() * 0.55;
      ctx.fillStyle =
        rand() > 0.32
          ? `rgba(246, 209, 108, ${alpha})`
          : `rgba(255, 240, 178, ${alpha * 0.9})`;

      if (rand() > 0.45) {
        // Irregular gold foil flake
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx + r * 1.4, gy + rand() * r);
        ctx.lineTo(gx + rand() * r, gy + r * 1.3);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(gx, gy, r * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Subtle paper vignette
  const edgeShade = ctx.createRadialGradient(
    x + w / 2,
    y + h / 2,
    Math.min(w, h) * 0.2,
    x + w / 2,
    y + h / 2,
    Math.max(w, h) * 0.78
  );
  edgeShade.addColorStop(0, "rgba(255, 220, 180, 0.04)");
  edgeShade.addColorStop(1, "rgba(35, 0, 0, 0.16)");
  ctx.fillStyle = edgeShade;
  ctx.fillRect(x, y, w, h);

  ctx.restore();
}

function drawDecorativeBorder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  borderStyle: BorderStyleId,
  inset = 12
) {
  if (borderStyle === "none") return;

  ctx.save();
  const bx = x + inset;
  const by = y + inset;
  const bw = w - inset * 2;
  const bh = h - inset * 2;

  ctx.strokeStyle = "rgba(242, 200, 104, 0.78)";
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, bw, bh);

  ctx.strokeStyle = "rgba(242, 200, 104, 0.42)";
  ctx.lineWidth = 1;
  ctx.strokeRect(bx + 5, by + 5, bw - 10, bh - 10);

  if (borderStyle === "cloud-fret") {
    const cornerSize = Math.min(20, Math.min(bw, bh) * 0.16);
    ctx.strokeStyle = "rgba(247, 214, 128, 0.85)";
    ctx.lineWidth = 1.6;

    const corners = [
      { cx: bx + 5, cy: by + 5, dx: 1, dy: 1 },
      { cx: bx + bw - 5, cy: by + 5, dx: -1, dy: 1 },
      { cx: bx + 5, cy: by + bh - 5, dx: 1, dy: -1 },
      { cx: bx + bw - 5, cy: by + bh - 5, dx: -1, dy: -1 },
    ];

    for (const c of corners) {
      ctx.beginPath();
      ctx.moveTo(c.cx, c.cy + c.dy * cornerSize);
      ctx.lineTo(c.cx + c.dx * cornerSize * 0.6, c.cy + c.dy * cornerSize);
      ctx.lineTo(c.cx + c.dx * cornerSize * 0.6, c.cy + c.dy * cornerSize * 0.45);
      ctx.lineTo(c.cx + c.dx * cornerSize * 0.3, c.cy + c.dy * cornerSize * 0.45);
      ctx.lineTo(c.cx + c.dx * cornerSize * 0.3, c.cy + c.dy * cornerSize * 0.72);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(c.cx + c.dx * cornerSize, c.cy);
      ctx.lineTo(c.cx + c.dx * cornerSize, c.cy + c.dy * cornerSize * 0.6);
      ctx.lineTo(c.cx + c.dx * cornerSize * 0.45, c.cy + c.dy * cornerSize * 0.6);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawCalligraphyChar(
  ctx: CanvasRenderingContext2D,
  char: string,
  cx: number,
  cy: number,
  fontSize: number,
  fontFamily: string,
  ink: InkColorOption,
  weight = 400
) {
  ctx.save();
  // Always use 400 in canvas font string so iOS Safari never drops custom fonts on synthetic bold
  ctx.font = `400 ${fontSize}px ${fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  const extraStroke =
    weight >= 700 ? fontSize * 0.026 : weight >= 600 ? fontSize * 0.016 : 0;

  if (ink.id === "ink-black") {
    // Subtle ink bleed halo
    ctx.shadowColor = ink.glowColor;
    ctx.shadowBlur = 3;
    ctx.fillStyle = ink.color;
    if (extraStroke > 0) {
      ctx.strokeStyle = ink.color;
      ctx.lineWidth = extraStroke;
      ctx.strokeText(char, cx, cy);
    }
    ctx.fillText(char, cx, cy);

    // Inner concentrated ink core
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(10, 8, 7, 0.85)";
    ctx.fillText(char, cx, cy);
  } else {
    // Metallic gold gradient ink
    const grad = ctx.createLinearGradient(
      cx - fontSize * 0.4,
      cy - fontSize * 0.45,
      cx + fontSize * 0.4,
      cy + fontSize * 0.45
    );
    grad.addColorStop(0, ink.color);
    grad.addColorStop(0.55, ink.secondaryColor);
    grad.addColorStop(1, ink.color);

    ctx.shadowColor = "rgba(70, 10, 5, 0.45)";
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 1.5;
    ctx.fillStyle = grad;
    if (extraStroke > 0) {
      ctx.strokeStyle = grad;
      ctx.lineWidth = extraStroke;
      ctx.strokeText(char, cx, cy);
    }
    ctx.fillText(char, cx, cy);
  }
  ctx.restore();
}

function drawSealStamp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  sealText: string
) {
  const clean = sealText.trim().slice(0, 4) || "麦芽糖";
  ctx.save();

  // Traditional seal background patch (subtle paper contrast + vermilion border)
  const half = size / 2;
  ctx.fillStyle = "rgba(180, 26, 22, 0.92)";
  ctx.strokeStyle = "rgba(255, 226, 178, 0.85)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cx - half, cy - half, size, size, 3);
  ctx.fill();
  ctx.stroke();

  // Inner seal hairline
  ctx.strokeStyle = "rgba(255, 232, 195, 0.55)";
  ctx.lineWidth = 0.8;
  ctx.strokeRect(cx - half + 3, cy - half + 3, size - 6, size - 6);

  // Seal characters (2x2 or 1x2)
  ctx.fillStyle = "#FDF0D5";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const chars = Array.from(clean);

  if (chars.length <= 2) {
    const fs = size * 0.4;
    ctx.font = `400 ${fs}px 'AlimamaDaoLiTiCore', 'LXGWWenKaiGBLiteCore', serif`;
    if (chars.length === 1) {
      ctx.fillText(chars[0], cx, cy);
    } else {
      ctx.fillText(chars[0], cx, cy - size * 0.19);
      ctx.fillText(chars[1], cx, cy + size * 0.21);
    }
  } else {
    const fs = size * 0.34;
    ctx.font = `400 ${fs}px 'AlimamaDaoLiTiCore', 'LXGWWenKaiGBLiteCore', serif`;
    const grid = [
      [cx + size * 0.19, cy - size * 0.18],
      [cx + size * 0.19, cy + size * 0.2],
      [cx - size * 0.19, cy - size * 0.18],
      [cx - size * 0.19, cy + size * 0.2],
    ];
    chars.forEach((ch, idx) => {
      if (grid[idx]) ctx.fillText(ch, grid[idx][0], grid[idx][1]);
    });
  }

  // Slight stamp texture flecks
  const rand = mulberry32(421 + clean.length * 13);
  ctx.fillStyle = "rgba(145, 16, 16, 0.35)";
  for (let i = 0; i < 14; i++) {
    ctx.fillRect(
      cx - half + rand() * size,
      cy - half + rand() * size,
      1.5,
      1.5
    );
  }

  ctx.restore();
}

function drawVerticalCoupletScroll(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
  config: CoupletConfig,
  paper: PaperStyleOption,
  ink: InkColorOption,
  fontMeta: ReturnType<typeof getFontMeta>,
  isLowerScroll: boolean,
  seedOffset: number
) {
  // Drop shadow
  ctx.save();
  ctx.shadowColor = "rgba(12, 4, 2, 0.42)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = paper.baseColor;
  ctx.fillRect(x, y, w, h);
  ctx.restore();

  drawXuanPaperBase(ctx, x, y, w, h, paper, seedOffset);
  drawDecorativeBorder(ctx, x, y, w, h, config.borderStyle, 12);

  const chars = Array.from(text.trim());
  if (chars.length === 0) return;

  const hasSignature =
    isLowerScroll &&
    (config.signatureText.trim().length > 0 || config.showSeal);

  const topPad = h * 0.085;
  const bottomPad = hasSignature ? h * 0.15 : h * 0.085;
  const usableH = h - topPad - bottomPad;
  const step = usableH / chars.length;
  const baseFontSize = Math.min(w * 0.62, step * 0.8) * fontMeta.letterScale;

  chars.forEach((char, idx) => {
    const cy = y + topPad + step * (idx + 0.5);
    drawCalligraphyChar(
      ctx,
      char,
      x + w / 2,
      cy,
      baseFontSize,
      fontMeta.canvasFontFamily,
      ink,
      fontMeta.weight
    );
  });

  // Signature + seal on the lower scroll
  if (hasSignature) {
    const sigChars = Array.from(config.signatureText.trim()).slice(0, 8);
    const sigX = x + w * 0.25;
    let currentY = y + h - bottomPad * 0.85;
    const sigFontSize = Math.max(13, w * 0.13);

    if (sigChars.length > 0) {
      ctx.save();
      ctx.font = `400 ${sigFontSize}px ${fontMeta.canvasFontFamily}`;
      ctx.fillStyle = ink.id === "ink-black" ? "rgba(22, 16, 14, 0.86)" : ink.color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const sigStep = Math.min(sigFontSize * 1.15, (bottomPad * 0.58) / sigChars.length);
      sigChars.forEach((ch, i) => {
        ctx.fillText(ch, sigX, currentY + i * sigStep);
      });
      currentY += sigChars.length * sigStep + sigFontSize * 0.7;
      ctx.restore();
    }

    if (config.showSeal) {
      const sealSize = Math.max(22, w * 0.22);
      const sealY = Math.min(y + h - sealSize * 0.9 - 14, currentY + 6);
      drawSealStamp(ctx, sigX, sealY, sealSize, config.sealText);
    }
  }
}

function drawHorizontalScroll(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
  config: CoupletConfig,
  paper: PaperStyleOption,
  ink: InkColorOption,
  fontMeta: ReturnType<typeof getFontMeta>
) {
  ctx.save();
  ctx.shadowColor = "rgba(12, 4, 2, 0.4)";
  ctx.shadowBlur = 20;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = paper.baseColor;
  ctx.fillRect(x, y, w, h);
  ctx.restore();

  drawXuanPaperBase(ctx, x, y, w, h, paper, 909);
  drawDecorativeBorder(ctx, x, y, w, h, config.borderStyle, 10);

  const rawChars = Array.from(text.trim());
  if (rawChars.length === 0) return;

  // Traditional reads right-to-left on horizontal scroll
  const displayChars =
    config.layoutDirection === "traditional"
      ? [...rawChars].reverse()
      : rawChars;

  const sidePad = w * 0.1;
  const usableW = w - sidePad * 2;
  const step = usableW / displayChars.length;
  const fontSize = Math.min(h * 0.62, step * 0.8) * fontMeta.letterScale;

  displayChars.forEach((char, idx) => {
    const cx = x + sidePad + step * (idx + 0.5);
    drawCalligraphyChar(
      ctx,
      char,
      cx,
      y + h / 2,
      fontSize,
      fontMeta.canvasFontFamily,
      ink,
      fontMeta.weight
    );
  });
}

function drawFuDiamond(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  side: number,
  config: CoupletConfig,
  paper: PaperStyleOption,
  ink: InkColorOption,
  fontMeta: ReturnType<typeof getFontMeta>
) {
  if (config.fuStyle === "none") return;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI / 4);

  // Drop shadow
  ctx.save();
  ctx.shadowColor = "rgba(12, 4, 2, 0.42)";
  ctx.shadowBlur = 20;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = paper.baseColor;
  ctx.fillRect(-side / 2, -side / 2, side, side);
  ctx.restore();

  drawXuanPaperBase(ctx, -side / 2, -side / 2, side, side, paper, 555);
  drawDecorativeBorder(ctx, -side / 2, -side / 2, side, side, config.borderStyle, 10);

  // Rotate back to upright (or upside-down if inverted 倒福)
  ctx.rotate(-Math.PI / 4);
  if (config.fuStyle === "inverted") {
    ctx.rotate(Math.PI);
  }

  const fuChar = Array.from(config.fuChar.trim())[0] || "福";
  const fontSize = side * 0.72 * fontMeta.letterScale;
  drawCalligraphyChar(
    ctx,
    fuChar,
    0,
    2,
    fontSize,
    fontMeta.canvasFontFamily,
    ink,
    fontMeta.weight
  );

  ctx.restore();
}

function drawLantern(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number
) {
  ctx.save();

  // Hanging cord
  ctx.strokeStyle = "rgba(120, 78, 48, 0.55)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, cy - radius - 8);
  ctx.stroke();

  // Warm daylight halo
  const halo = ctx.createRadialGradient(cx, cy, radius * 0.4, cx, cy, radius * 2.1);
  halo.addColorStop(0, "rgba(255, 186, 120, 0.28)");
  halo.addColorStop(0.6, "rgba(255, 186, 120, 0.09)");
  halo.addColorStop(1, "rgba(255, 186, 120, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Lantern body
  const body = ctx.createRadialGradient(
    cx - radius * 0.3,
    cy - radius * 0.35,
    radius * 0.15,
    cx,
    cy,
    radius * 1.15
  );
  body.addColorStop(0, "#FF8A5C");
  body.addColorStop(0.55, "#EF4A32");
  body.addColorStop(1, "#C9261C");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(cx, cy, radius, radius * 1.08, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bamboo ribs
  ctx.strokeStyle = "rgba(140, 24, 18, 0.28)";
  ctx.lineWidth = 1.2;
  for (const t of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.abs(radius * t) + radius * 0.08, radius * 1.08, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx - radius, cy);
  ctx.lineTo(cx + radius, cy);
  ctx.stroke();

  // Gold caps
  ctx.fillStyle = "#E7B65A";
  ctx.fillRect(cx - radius * 0.42, cy - radius * 1.14, radius * 0.84, radius * 0.2);
  ctx.fillRect(cx - radius * 0.42, cy + radius * 0.94, radius * 0.84, radius * 0.2);
  ctx.strokeStyle = "rgba(120, 78, 32, 0.45)";
  ctx.lineWidth = 1;
  ctx.strokeRect(cx - radius * 0.42, cy - radius * 1.14, radius * 0.84, radius * 0.2);
  ctx.strokeRect(cx - radius * 0.42, cy + radius * 0.94, radius * 0.84, radius * 0.2);

  // Tassel
  ctx.strokeStyle = "rgba(214, 60, 40, 0.75)";
  ctx.lineWidth = 1.4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 2.6, cy + radius * 1.14);
    ctx.lineTo(cx + i * 3.4, cy + radius * 1.55);
    ctx.stroke();
  }

  ctx.restore();
}

function drawDoorBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
) {
  // Sunlit courtyard wall in warm plaster tones
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#FBF4E7");
  bg.addColorStop(0.5, "#F1E5D1");
  bg.addColorStop(1, "#E3D1B4");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft morning bloom from upper-left
  const sun = ctx.createRadialGradient(
    w * 0.26,
    h * 0.06,
    24,
    w * 0.3,
    h * 0.24,
    w * 0.78
  );
  sun.addColorStop(0, "rgba(255, 250, 234, 0.95)");
  sun.addColorStop(0.42, "rgba(255, 238, 202, 0.42)");
  sun.addColorStop(1, "rgba(255, 238, 202, 0)");
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  // Gentle plaster grain
  const rand = mulberry32(2026);
  for (let i = 0; i < 1600; i++) {
    const px = rand() * w;
    const py = rand() * h;
    ctx.fillStyle =
      rand() > 0.5 ? "rgba(255, 255, 255, 0.12)" : "rgba(154, 120, 86, 0.06)";
    ctx.fillRect(px, py, 1.2, 1.2);
  }

  // Soft shading toward the ground line
  const shade = ctx.createLinearGradient(0, h * 0.55, 0, h);
  shade.addColorStop(0, "rgba(126, 92, 60, 0)");
  shade.addColorStop(1, "rgba(126, 92, 60, 0.13)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, h * 0.55, w, h * 0.45);

  // Central wooden door panel
  const doorW = w * 0.56;
  const doorX = (w - doorW) / 2;
  const doorY = h * 0.24;
  const doorH = h * 0.76;

  // Door frame lintel
  const lintel = ctx.createLinearGradient(0, doorY - 26, 0, doorY + 4);
  lintel.addColorStop(0, "#BC8559");
  lintel.addColorStop(1, "#9A6742");
  ctx.fillStyle = lintel;
  ctx.fillRect(doorX - 38, doorY - 26, doorW + 76, 30);
  ctx.fillStyle = "rgba(255, 242, 218, 0.4)";
  ctx.fillRect(doorX - 38, doorY - 26, doorW + 76, 4);
  ctx.strokeStyle = "rgba(122, 81, 50, 0.42)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(doorX - 38, doorY - 26, doorW + 76, 30);

  // Door pillars
  ctx.fillStyle = "#95603E";
  ctx.fillRect(doorX - 24, doorY, 24, doorH);
  ctx.fillRect(doorX + doorW, doorY, 24, doorH);
  ctx.fillStyle = "rgba(255, 238, 210, 0.22)";
  ctx.fillRect(doorX - 24, doorY, 5, doorH);
  ctx.fillRect(doorX + doorW, doorY, 4, doorH);

  // Inner double-door leaves in warm polished wood
  const leafGrad = ctx.createLinearGradient(doorX, doorY, doorX + doorW, doorY);
  leafGrad.addColorStop(0, "#B87C59");
  leafGrad.addColorStop(0.46, "#C88E67");
  leafGrad.addColorStop(0.5, "#8B5538");
  leafGrad.addColorStop(0.54, "#C88E67");
  leafGrad.addColorStop(1, "#B87C59");
  ctx.fillStyle = leafGrad;
  ctx.fillRect(doorX, doorY, doorW, doorH);

  // Subtle wooden vertical planks
  for (let i = 1; i < 8; i++) {
    if (i === 4) continue;
    const px = doorX + (doorW / 8) * i;
    ctx.strokeStyle = "rgba(255, 236, 208, 0.18)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px, doorY);
    ctx.lineTo(px, doorY + doorH);
    ctx.stroke();
  }

  // Gilt door studs (门钉)
  const leafW = doorW / 2;
  for (const leafX of [doorX, doorX + leafW]) {
    for (let col = 0; col < 4; col++) {
      const sx = leafX + leafW * (0.17 + col * 0.22);
      for (let row = 0; row < 7; row++) {
        const sy = doorY + doorH * (0.09 + row * 0.135);
        ctx.fillStyle = "#D9A54F";
        ctx.beginPath();
        ctx.arc(sx, sy, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 240, 200, 0.75)";
        ctx.beginPath();
        ctx.arc(sx - 1.4, sy - 1.4, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Brass door knockers (门环)
  const ringY = doorY + doorH * 0.54;
  for (const rx of [w / 2 - 42, w / 2 + 42]) {
    ctx.save();
    ctx.fillStyle = "rgba(224, 172, 87, 0.55)";
    ctx.beginPath();
    ctx.arc(rx, ringY - 12, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#F0CB88";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(rx, ringY + 6, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 244, 214, 0.65)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(rx, ringY + 6, 12, Math.PI * 0.9, Math.PI * 1.7);
    ctx.stroke();
    ctx.restore();
  }

  // Festive lanterns on both sides of the doorway
  drawLantern(ctx, doorX - 96, 226, 34);
  drawLantern(ctx, doorX + doorW + 96, 226, 34);

  // Stone threshold at the bottom
  const stepY = h - 54;
  const step = ctx.createLinearGradient(0, stepY, 0, h);
  step.addColorStop(0, "#DCCCB2");
  step.addColorStop(1, "#C6B092");
  ctx.fillStyle = step;
  ctx.fillRect(0, stepY, w, 54);
  ctx.strokeStyle = "rgba(255, 250, 238, 0.55)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, stepY);
  ctx.lineTo(w, stepY);
  ctx.stroke();
}

export type CoupletRegionId = "upper" | "lower" | "horizontal" | "fu";

export interface CoupletHotspot {
  id: CoupletRegionId;
  label: string;
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
  isDiamond?: boolean;
}

export function getCoupletHotspots(
  mode: PreviewSceneMode,
  layoutDirection: CoupletConfig["layoutDirection"],
  showFu: boolean
): CoupletHotspot[] {
  const isTraditional = layoutDirection === "traditional";

  if (mode === "door-scene") {
    const w = 1200;
    const h = 1480;
    const scrollW = 166;
    const scrollH = 1040;
    const scrollY = Math.round(h * 0.24) - 26;
    const leftX = 74;
    const rightX = w - 74 - scrollW;
    const upperX = isTraditional ? rightX : leftX;
    const lowerX = isTraditional ? leftX : rightX;

    const hotspots: CoupletHotspot[] = [
      {
        id: "horizontal",
        label: "横批",
        leftPct: (((w - 540) / 2) / w) * 100,
        topPct: (92 / h) * 100,
        widthPct: (540 / w) * 100,
        heightPct: (148 / h) * 100,
      },
      {
        id: "upper",
        label: "上联",
        leftPct: (upperX / w) * 100,
        topPct: (scrollY / h) * 100,
        widthPct: (scrollW / w) * 100,
        heightPct: (scrollH / h) * 100,
      },
      {
        id: "lower",
        label: "下联",
        leftPct: (lowerX / w) * 100,
        topPct: (scrollY / h) * 100,
        widthPct: (scrollW / w) * 100,
        heightPct: (scrollH / h) * 100,
      },
    ];

    if (showFu) {
      const box = 260;
      hotspots.push({
        id: "fu",
        label: "福字",
        leftPct: ((w / 2 - box / 2) / w) * 100,
        topPct: ((690 - box / 2) / h) * 100,
        widthPct: (box / w) * 100,
        heightPct: (box / h) * 100,
        isDiamond: true,
      });
    }

    return hotspots;
  }

  const w = 1320;
  const h = 1640;
  const scrollW = 196;
  const scrollH = 1140;
  const scrollY = 315;
  const leftX = 164;
  const rightX = w - 164 - scrollW;
  const upperX = isTraditional ? rightX : leftX;
  const lowerX = isTraditional ? leftX : rightX;

  const hotspots: CoupletHotspot[] = [
    {
      id: "horizontal",
      label: "横批",
      leftPct: (((w - 640) / 2) / w) * 100,
      topPct: (88 / h) * 100,
      widthPct: (640 / w) * 100,
      heightPct: (168 / h) * 100,
    },
    {
      id: "upper",
      label: "上联",
      leftPct: (upperX / w) * 100,
      topPct: (scrollY / h) * 100,
      widthPct: (scrollW / w) * 100,
      heightPct: (scrollH / h) * 100,
    },
    {
      id: "lower",
      label: "下联",
      leftPct: (lowerX / w) * 100,
      topPct: (scrollY / h) * 100,
      widthPct: (scrollW / w) * 100,
      heightPct: (scrollH / h) * 100,
    },
  ];

  if (showFu) {
    const box = 290;
    hotspots.push({
      id: "fu",
      label: "福字",
      leftPct: ((w / 2 - box / 2) / w) * 100,
      topPct: ((860 - box / 2) / h) * 100,
      widthPct: (box / w) * 100,
      heightPct: (box / h) * 100,
      isDiamond: true,
    });
  }

  return hotspots;
}

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();

const DOOR_SCENE_BASE_PATHS: Record<DoorSceneVariant, string[]> = {
  palace: ["/images/door-palace.webp"],
  "jiangnan-snow": ["/images/door-jiangnan-snow.webp"],
  courtyard: ["/images/door-courtyard.webp"],
};

const PRINT_SHEET_BG_PATHS: Record<PrintSheetVariant, string[]> = {
  brocade: ["/images/print-sheet-bg.webp"],
  shanshui: ["/images/print-sheet-shanshui.webp"],
  qingming: ["/images/print-sheet-qingming.webp"],
};

export function preloadSceneBackdrops(): void {
  if (typeof window === "undefined") return;
  const allEntries: [string, string[]][] = [
    ["door-palace", DOOR_SCENE_BASE_PATHS.palace],
    ["door-courtyard", DOOR_SCENE_BASE_PATHS.courtyard],
    ["print-sheet-qingming", PRINT_SHEET_BG_PATHS.qingming],
    ["print-sheet-brocade", PRINT_SHEET_BG_PATHS.brocade],
    ["print-sheet-shanshui", PRINT_SHEET_BG_PATHS.shanshui],
  ];
  for (const [key, paths] of allEntries) {
    void loadCachedBackdrop(key, paths);
  }
}

function loadSingleImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function loadCachedBackdrop(
  cacheKey: string,
  candidates: string[]
): Promise<HTMLImageElement | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  const existing = imageCache.get(cacheKey);
  if (existing) return existing;

  const promise = (async () => {
    for (const src of candidates) {
      const img = await loadSingleImage(src);
      if (img) return img;
    }
    imageCache.delete(cacheKey);
    return null;
  })();

  imageCache.set(cacheKey, promise);
  return promise;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  targetW: number,
  targetH: number
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const targetRatio = targetW / targetH;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > targetRatio) {
    sw = img.naturalHeight * targetRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / targetRatio;
    sy = (img.naturalHeight - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
}

export async function renderCoupletCanvas(
  canvas: HTMLCanvasElement,
  config: CoupletConfig,
  mode: PreviewSceneMode,
  doorVariant: DoorSceneVariant = "palace",
  printVariant: PrintSheetVariant = "brocade"
): Promise<void> {
  const backdropPromise =
    mode === "door-scene"
      ? loadCachedBackdrop(
          `door-${doorVariant}`,
          DOOR_SCENE_BASE_PATHS[doorVariant]
        )
      : loadCachedBackdrop(
          `print-sheet-${printVariant}`,
          PRINT_SHEET_BG_PATHS[printVariant]
        );

  // 汉隶书与行书为纯简体字库，自动以简体渲染以保证 100% 字形统一；欧体/颜体楷书完整支持繁简切换
  const isSimplifiedOnlyFont =
    config.fontStyle === "cao-quan" || config.fontStyle === "xing-shu";
  const effectiveScript: ScriptVariant = isSimplifiedOnlyFont
    ? "simplified"
    : (config.scriptVariant ?? "traditional");

  const displayConfig: CoupletConfig = {
    ...config,
    scriptVariant: effectiveScript,
    upperLine: formatCoupletScript(config.upperLine, effectiveScript),
    lowerLine: formatCoupletScript(config.lowerLine, effectiveScript),
    horizontalScroll: formatCoupletScript(
      config.horizontalScroll,
      effectiveScript
    ),
    fuChar: formatCoupletScript(config.fuChar, effectiveScript),
    signatureText: formatCoupletScript(config.signatureText, effectiveScript),
    sealText: formatCoupletScript(config.sealText, effectiveScript),
  };

  const combinedText = `${displayConfig.upperLine}${displayConfig.lowerLine}${displayConfig.horizontalScroll}${displayConfig.fuChar}${displayConfig.signatureText}${displayConfig.sealText}`;
  const [, loadedBackdropImg] = await Promise.all([
    ensureCalligraphyFontsLoaded(config.fontStyle, combinedText),
    backdropPromise,
  ]);

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const fontMeta = getFontMeta(config.fontStyle);
  const paper = getPaperMeta(config.paperStyle);
  const ink = getInkMeta(config.inkColor);

  if (mode === "door-scene") {
    const width = 1200;
    const height = 1480;
    canvas.width = width;
    canvas.height = height;

    const backdropImg = loadedBackdropImg;
    if (backdropImg) {
      drawCoverImage(ctx, backdropImg, width, height);
      const vignette = ctx.createRadialGradient(
        width / 2,
        height * 0.48,
        width * 0.25,
        width / 2,
        height * 0.5,
        width * 0.78
      );
      if (doorVariant === "jiangnan-snow") {
        vignette.addColorStop(0, "rgba(25, 18, 14, 0.01)");
        vignette.addColorStop(1, "rgba(25, 18, 14, 0.14)");
      } else {
        vignette.addColorStop(0, "rgba(18, 8, 5, 0.03)");
        vignette.addColorStop(1, "rgba(18, 8, 5, 0.24)");
      }
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);
    } else {
      drawDoorBackdrop(ctx, width, height);
    }

    // Horizontal Scroll (横批)
    const hpW = 540;
    const hpH = 148;
    const hpX = (width - hpW) / 2;
    const hpY = 92;
    drawHorizontalScroll(
      ctx,
      hpX,
      hpY,
      hpW,
      hpH,
      displayConfig.horizontalScroll,
      displayConfig,
      paper,
      ink,
      fontMeta
    );

    // Vertical Couplet Scrolls (上联 & 下联)
    const scrollW = 166;
    const scrollH = 1040;
    const scrollY = Math.round(height * 0.24) - 26;
    const leftX = 74;
    const rightX = width - 74 - scrollW;

    const isTraditional = displayConfig.layoutDirection === "traditional";
    const upperX = isTraditional ? rightX : leftX;
    const lowerX = isTraditional ? leftX : rightX;

    drawVerticalCoupletScroll(
      ctx,
      upperX,
      scrollY,
      scrollW,
      scrollH,
      displayConfig.upperLine,
      displayConfig,
      paper,
      ink,
      fontMeta,
      false,
      101
    );

    drawVerticalCoupletScroll(
      ctx,
      lowerX,
      scrollY,
      scrollW,
      scrollH,
      displayConfig.lowerLine,
      displayConfig,
      paper,
      ink,
      fontMeta,
      true,
      202
    );

    // Central Fu Diamond (斗方福字)
    drawFuDiamond(
      ctx,
      width / 2,
      690,
      220,
      displayConfig,
      paper,
      ink,
      fontMeta
    );
  } else {
    // High-resolution exhibition / print sheet mode
    const width = 1320;
    const height = 1640;
    canvas.width = width;
    canvas.height = height;

    const printBgImg = loadedBackdropImg;
    if (printBgImg) {
      drawCoverImage(ctx, printBgImg, width, height);
    } else {
      // Warm Xuan paper mat fallback
      const matGrad = ctx.createLinearGradient(0, 0, 0, height);
      matGrad.addColorStop(0, "#FAF4EA");
      matGrad.addColorStop(1, "#EFE5D5");
      ctx.fillStyle = matGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle mat border
      ctx.strokeStyle = "rgba(145, 110, 75, 0.25)";
      ctx.lineWidth = 2;
      ctx.strokeRect(32, 32, width - 64, height - 64);
    }

    // Top Horizontal Scroll
    const hpW = 640;
    const hpH = 168;
    drawHorizontalScroll(
      ctx,
      (width - hpW) / 2,
      88,
      hpW,
      hpH,
      displayConfig.horizontalScroll,
      displayConfig,
      paper,
      ink,
      fontMeta
    );

    // Vertical Couplet Scrolls
    const scrollW = 196;
    const scrollH = 1140;
    const scrollY = 315;
    const leftX = 164;
    const rightX = width - 164 - scrollW;

    const isTraditional = displayConfig.layoutDirection === "traditional";
    const upperX = isTraditional ? rightX : leftX;
    const lowerX = isTraditional ? leftX : rightX;

    drawVerticalCoupletScroll(
      ctx,
      upperX,
      scrollY,
      scrollW,
      scrollH,
      displayConfig.upperLine,
      displayConfig,
      paper,
      ink,
      fontMeta,
      false,
      101
    );

    drawVerticalCoupletScroll(
      ctx,
      lowerX,
      scrollY,
      scrollW,
      scrollH,
      displayConfig.lowerLine,
      displayConfig,
      paper,
      ink,
      fontMeta,
      true,
      202
    );

    // Central Fu Diamond
    drawFuDiamond(
      ctx,
      width / 2,
      860,
      250,
      displayConfig,
      paper,
      ink,
      fontMeta
    );

    // Subtle bottom studio colophon
    ctx.save();
    ctx.fillStyle = "rgba(86, 58, 38, 0.78)";
    ctx.font = "400 22px 'LXGWWenKaiGBLiteCore', 'Kaiti SC', serif";
    ctx.textAlign = "center";
    ctx.fillText(
      `麦芽糖 · 墨韵对联 · ${fontMeta.name} · ${paper.name} · ${
        isTraditional ? "传统右起" : "现代左起"
      }`,
      width / 2,
      height - 70
    );
    ctx.restore();
  }
}

export async function renderWallpaperCanvas(
  canvas: HTMLCanvasElement,
  config: CoupletConfig,
  mode: PreviewSceneMode,
  doorVariant: DoorSceneVariant = "jiangnan-snow",
  printVariant: PrintSheetVariant = "qingming"
): Promise<void> {
  const backdropPromise =
    mode === "door-scene"
      ? loadCachedBackdrop(
          `door-${doorVariant}`,
          DOOR_SCENE_BASE_PATHS[doorVariant]
        )
      : loadCachedBackdrop(
          `print-sheet-${printVariant}`,
          PRINT_SHEET_BG_PATHS[printVariant]
        );

  const isSimplifiedOnlyFont =
    config.fontStyle === "cao-quan" || config.fontStyle === "xing-shu";
  const effectiveScript: ScriptVariant = isSimplifiedOnlyFont
    ? "simplified"
    : (config.scriptVariant ?? "traditional");

  const displayConfig: CoupletConfig = {
    ...config,
    scriptVariant: effectiveScript,
    upperLine: formatCoupletScript(config.upperLine, effectiveScript),
    lowerLine: formatCoupletScript(config.lowerLine, effectiveScript),
    horizontalScroll: formatCoupletScript(
      config.horizontalScroll,
      effectiveScript
    ),
    fuChar: formatCoupletScript(config.fuChar, effectiveScript),
    signatureText: formatCoupletScript(config.signatureText, effectiveScript),
    sealText: formatCoupletScript(config.sealText, effectiveScript),
  };

  const combinedText = `${displayConfig.upperLine}${displayConfig.lowerLine}${displayConfig.horizontalScroll}${displayConfig.fuChar}${displayConfig.signatureText}${displayConfig.sealText}`;
  const [, loadedBackdropImg] = await Promise.all([
    ensureCalligraphyFontsLoaded(config.fontStyle, combinedText),
    backdropPromise,
  ]);

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const fontMeta = getFontMeta(config.fontStyle);
  const paper = getPaperMeta(config.paperStyle);
  const ink = getInkMeta(config.inkColor);

  // 9:16 手机高清锁屏壁纸 (1080 x 1920)，顶部留出约 23% 锁屏时钟安全区
  const width = 1080;
  const height = 1920;
  canvas.width = width;
  canvas.height = height;

  if (loadedBackdropImg) {
    drawCoverImage(ctx, loadedBackdropImg, width, height);
  } else if (mode === "door-scene") {
    drawDoorBackdrop(ctx, width, height);
  } else {
    const matGrad = ctx.createLinearGradient(0, 0, 0, height);
    matGrad.addColorStop(0, "#FAF4EA");
    matGrad.addColorStop(1, "#EFE5D5");
    ctx.fillStyle = matGrad;
    ctx.fillRect(0, 0, width, height);
  }

  // 顶部柔光渐变，确保手机锁屏时间与日期清晰可读
  const isLightScene =
    (mode === "door-scene" && doorVariant === "jiangnan-snow") ||
    mode === "print-sheet";
  const topScrim = ctx.createLinearGradient(0, 0, 0, 500);
  if (isLightScene) {
    topScrim.addColorStop(0, "rgba(248, 243, 234, 0.56)");
    topScrim.addColorStop(0.65, "rgba(248, 243, 234, 0.16)");
    topScrim.addColorStop(1, "rgba(248, 243, 234, 0)");
  } else {
    topScrim.addColorStop(0, "rgba(16, 8, 5, 0.58)");
    topScrim.addColorStop(0.65, "rgba(16, 8, 5, 0.18)");
    topScrim.addColorStop(1, "rgba(16, 8, 5, 0)");
  }
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, width, 500);

  // 横批位于锁屏时间区下方
  const hpW = 480;
  const hpH = 126;
  drawHorizontalScroll(
    ctx,
    (width - hpW) / 2,
    445,
    hpW,
    hpH,
    displayConfig.horizontalScroll,
    displayConfig,
    paper,
    ink,
    fontMeta
  );

  // 上下联对称排布
  const scrollW = 152;
  const scrollH = 1040;
  const scrollY = 620;
  const leftX = 68;
  const rightX = width - 68 - scrollW;
  const isTraditional = displayConfig.layoutDirection === "traditional";
  const upperX = isTraditional ? rightX : leftX;
  const lowerX = isTraditional ? leftX : rightX;

  drawVerticalCoupletScroll(
    ctx,
    upperX,
    scrollY,
    scrollW,
    scrollH,
    displayConfig.upperLine,
    displayConfig,
    paper,
    ink,
    fontMeta,
    false,
    101
  );

  drawVerticalCoupletScroll(
    ctx,
    lowerX,
    scrollY,
    scrollW,
    scrollH,
    displayConfig.lowerLine,
    displayConfig,
    paper,
    ink,
    fontMeta,
    true,
    202
  );

  // 中央斗方福字
  drawFuDiamond(
    ctx,
    width / 2,
    1095,
    212,
    displayConfig,
    paper,
    ink,
    fontMeta
  );

  // 底部淡雅落款
  ctx.save();
  ctx.fillStyle = isLightScene
    ? "rgba(82, 56, 36, 0.72)"
    : "rgba(250, 240, 224, 0.76)";
  ctx.font = "400 22px 'LXGWWenKaiGBLiteCore', 'Kaiti SC', serif";
  ctx.textAlign = "center";
  ctx.fillText("麦芽糖 · 墨韵对联", width / 2, height - 88);
  ctx.restore();
}
