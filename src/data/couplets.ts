import type {
  BorderStyleId,
  CalligraphyStyleId,
  CoupletConfig,
  CoupletPreset,
  CraftType,
  InkColorId,
  PaperMaterialId,
  PaperStyleId,
  SizeSpecId,
} from "@/types/chunlian";

export const DEFAULT_COUPLET_CONFIG: CoupletConfig = {
  upperLine: "银羊启泰千门瑞",
  lowerLine: "墨韵迎春万户新",
  horizontalScroll: "吉羊纳福",
  fuChar: "福",
  fuStyle: "upright",
  fontStyle: "ou-kai",
  paperStyle: "gilt-speckled",
  inkColor: "ink-black",
  borderStyle: "cloud-fret",
  layoutDirection: "traditional",
  scriptVariant: "traditional",
  signatureText: "丁未新春敬书",
  sealText: "麦芽糖",
  showSeal: true,
};

export interface FontStyleOption {
  id: CalligraphyStyleId;
  name: string;
  shortName: string;
  subtitle: string;
  fontFamily: string;
  canvasFontFamily: string;
  badge: string;
  letterScale: number;
  weight: number;
}

export const FONT_STYLE_OPTIONS: FontStyleOption[] = [
  {
    id: "ou-kai",
    name: "欧体楷书",
    shortName: "欧体",
    subtitle: "险峻挺拔、法度严谨，取意欧阳询楷书",
    fontFamily: "'LXGWWenKaiGBLite', 'Kaiti SC', 'STKaiti', 'KaiTi', serif",
    canvasFontFamily:
      "'LXGWWenKaiGBLite', 'Kaiti SC', 'STKaiti', 'KaiTi', serif",
    badge: "法度谨严",
    letterScale: 0.98,
    weight: 400,
  },
  {
    id: "yan-kai",
    name: "颜体楷书",
    shortName: "颜体",
    subtitle: "宽博厚重、筋骨雄健，取意颜真卿楷书",
    fontFamily: "'LXGWWenKaiGBLite', 'Kaiti SC', 'STKaiti', 'KaiTi', serif",
    canvasFontFamily:
      "'LXGWWenKaiGBLite', 'Kaiti SC', 'STKaiti', 'KaiTi', serif",
    badge: "雄浑大气",
    letterScale: 1.02,
    weight: 700,
  },
  {
    id: "cao-quan",
    name: "曹全碑隶书",
    shortName: "曹全",
    subtitle: "秀逸舒展、蚕头燕尾，取意曹全碑",
    fontFamily:
      "var(--font-lishu), 'LXGWWenKaiGBLite', 'Baoli SC', 'STLiti', 'LiSu', serif",
    canvasFontFamily:
      "'AlimamaDaoLiTi', 'LXGWWenKaiGBLite', 'Baoli SC', 'STLiti', 'LiSu', serif",
    badge: "秀逸灵动",
    letterScale: 0.94,
    weight: 400,
  },
  {
    id: "shi-chen",
    name: "史晨碑隶书",
    shortName: "史晨",
    subtitle: "端严方正、波磔分明，取意史晨碑",
    fontFamily:
      "var(--font-lishu), 'LXGWWenKaiGBLite', 'Baoli SC', 'STLiti', 'LiSu', serif",
    canvasFontFamily:
      "'AlimamaDaoLiTi', 'LXGWWenKaiGBLite', 'Baoli SC', 'STLiti', 'LiSu', serif",
    badge: "端庄古拙",
    letterScale: 0.9,
    weight: 600,
  },
  {
    id: "xing-shu",
    name: "行书",
    shortName: "行书",
    subtitle: "行笔流畅、气韵贯通，适合喜庆对联",
    fontFamily:
      "var(--font-maobi), 'LXGWWenKaiGBLite', 'Kaiti SC', 'STKaiti', serif",
    canvasFontFamily:
      "'MaShanZheng', 'LXGWWenKaiGBLite', 'Kaiti SC', 'STKaiti', serif",
    badge: "灵动流畅",
    letterScale: 1.02,
    weight: 400,
  },
];

export interface PaperStyleOption {
  id: PaperStyleId;
  name: string;
  description: string;
  baseColor: string;
  gradientTop: string;
  gradientBottom: string;
  hasGoldSpeckles: boolean;
  speckleDensity: number;
  hasDarkPattern: boolean;
}

export const PAPER_STYLE_OPTIONS: PaperStyleOption[] = [
  {
    id: "gilt-speckled",
    name: "洒金万年红",
    description: "传统朱红配碎金箔点染，年味浓郁",
    baseColor: "#B31B1B",
    gradientTop: "#C62222",
    gradientBottom: "#9A1414",
    hasGoldSpeckles: true,
    speckleDensity: 1,
    hasDarkPattern: false,
  },
  {
    id: "cinnabar",
    name: "纯正朱砂红",
    description: "素净宣纸纹理，突出墨迹笔意",
    baseColor: "#BA1F1F",
    gradientTop: "#C92626",
    gradientBottom: "#A51818",
    hasGoldSpeckles: false,
    speckleDensity: 0,
    hasDarkPattern: false,
  },
  {
    id: "antique-red",
    name: "古风洒金笺",
    description: "沉稳绛红底色配细密金屑，古朴耐看",
    baseColor: "#8E1919",
    gradientTop: "#9D1E1E",
    gradientBottom: "#741111",
    hasGoldSpeckles: true,
    speckleDensity: 1.35,
    hasDarkPattern: false,
  },
  {
    id: "imperial-cloud",
    name: "御制暗纹红",
    description: "暗印祥云团寿底纹，端庄典雅",
    baseColor: "#A81717",
    gradientTop: "#B71D1D",
    gradientBottom: "#8A1010",
    hasGoldSpeckles: true,
    speckleDensity: 0.45,
    hasDarkPattern: true,
  },
];

export interface InkColorOption {
  id: InkColorId;
  name: string;
  color: string;
  secondaryColor: string;
  glowColor: string;
  swatch: string;
}

export const INK_COLOR_OPTIONS: InkColorOption[] = [
  {
    id: "ink-black",
    name: "松烟浓墨",
    color: "#161210",
    secondaryColor: "#2C2320",
    glowColor: "rgba(18, 12, 10, 0.25)",
    swatch: "#1A1512",
  },
  {
    id: "gold-leaf",
    name: "泥金鎏金",
    color: "#F7D97E",
    secondaryColor: "#D6A136",
    glowColor: "rgba(255, 224, 130, 0.28)",
    swatch: "#E7BE54",
  },
  {
    id: "bronze-gold",
    name: "古韵赤金",
    color: "#E8BA67",
    secondaryColor: "#B37E29",
    glowColor: "rgba(218, 165, 65, 0.22)",
    swatch: "#C7933B",
  },
];

export const BORDER_STYLE_OPTIONS: { id: BorderStyleId; name: string }[] = [
  { id: "cloud-fret", name: "祥云回纹" },
  { id: "gold-line", name: "素雅金框" },
  { id: "none", name: "无边框" },
];

export const COUPLET_PRESETS: CoupletPreset[] = [
  {
    id: "goat-1",
    category: "丁未羊年",
    title: "银羊墨韵迎新春",
    upperLine: "银羊启泰千门瑞",
    lowerLine: "墨韵迎春万户新",
    horizontalScroll: "吉羊纳福",
    recommendedFont: "cao-quan",
    note: "2027 丁未羊年定制，兼顾书法雅意",
  },
  {
    id: "goat-2",
    category: "丁未羊年",
    title: "三阳开泰福满堂",
    upperLine: "三阳开泰春风暖",
    lowerLine: "万象更新福泽长",
    horizontalScroll: "春满人间",
    recommendedFont: "ou-kai",
    note: "楷书端正大气，贴大门尤佳",
  },
  {
    id: "goat-3",
    category: "丁未羊年",
    title: "灵羊献瑞五言联",
    upperLine: "灵羊呈瑞气",
    lowerLine: "彩笔绘春光",
    horizontalScroll: "吉庆有余",
    recommendedFont: "cao-quan",
    note: "五言短联，隶书书写字大浑厚",
  },
  {
    id: "classic-1",
    category: "经典迎春",
    title: "天增岁月人增寿",
    upperLine: "天增岁月人增寿",
    lowerLine: "春满乾坤福满门",
    horizontalScroll: "四季平安",
    recommendedFont: "ou-kai",
    note: "传世名联，老少咸宜",
  },
  {
    id: "classic-2",
    category: "经典迎春",
    title: "一帆风顺吉星照",
    upperLine: "一帆风顺吉星照",
    lowerLine: "万事如意福临门",
    horizontalScroll: "喜迎新春",
    recommendedFont: "xing-shu",
  },
  {
    id: "study-1",
    category: "书香雅居",
    title: "室雅墨香春意闹",
    upperLine: "室雅何须大",
    lowerLine: "书香自致远",
    horizontalScroll: "清欢致远",
    recommendedFont: "yan-kai",
    note: "适合书房、茶室张贴",
  },
  {
    id: "study-2",
    category: "书香雅居",
    title: "汉隶唐楷伴岁华",
    upperLine: "墨池春水绿",
    lowerLine: "笔架晚云红",
    horizontalScroll: "翰墨飘香",
    recommendedFont: "cao-quan",
    note: "致敬习书之人，极有雅趣",
  },
  {
    id: "house-1",
    category: "乔迁纳福",
    title: "吉星高照新居福",
    upperLine: "吉星高照平安宅",
    lowerLine: "福气常临幸福家",
    horizontalScroll: "安居乐业",
    recommendedFont: "ou-kai",
  },
  {
    id: "biz-1",
    category: "商铺兴隆",
    title: "门迎晓日财源广",
    upperLine: "门迎晓日财源广",
    lowerLine: "户纳春风吉庆多",
    horizontalScroll: "生意兴隆",
    recommendedFont: "cao-quan",
  },
  {
    id: "goat-4",
    category: "丁未羊年",
    title: "金羊踏雪千山翠",
    upperLine: "金羊踏雪千山翠",
    lowerLine: "紫燕衔春万木荣",
    horizontalScroll: "瑞雪迎春",
    recommendedFont: "shi-chen",
  },
  {
    id: "goat-5",
    category: "丁未羊年",
    title: "丁未呈祥家业旺",
    upperLine: "丁未呈祥家业旺",
    lowerLine: "春风送暖岁华新",
    horizontalScroll: "岁稔年丰",
    recommendedFont: "yan-kai",
  },
  {
    id: "goat-6",
    category: "丁未羊年",
    title: "吉羊报喜梅先绽",
    upperLine: "吉羊报喜梅先绽",
    lowerLine: "瑞气盈门福自来",
    horizontalScroll: "喜气盈门",
    recommendedFont: "xing-shu",
  },
  {
    id: "goat-7",
    category: "丁未羊年",
    title: "羊毫挥瑞景",
    upperLine: "羊毫挥瑞景",
    lowerLine: "春色满华堂",
    horizontalScroll: "祥瑞满门",
    recommendedFont: "cao-quan",
  },
  {
    id: "classic-3",
    category: "经典迎春",
    title: "爆竹一声除旧岁",
    upperLine: "爆竹一声除旧岁",
    lowerLine: "桃符万户更新春",
    horizontalScroll: "万象更新",
    recommendedFont: "yan-kai",
  },
  {
    id: "classic-4",
    category: "经典迎春",
    title: "迎新春江山锦绣",
    upperLine: "迎新春江山锦绣",
    lowerLine: "辞旧岁事泰辉煌",
    horizontalScroll: "锦绣前程",
    recommendedFont: "ou-kai",
  },
  {
    id: "classic-5",
    category: "经典迎春",
    title: "喜居宝地千年旺",
    upperLine: "喜居宝地千年旺",
    lowerLine: "福照家门万事兴",
    horizontalScroll: "喜迎新春",
    recommendedFont: "xing-shu",
  },
  {
    id: "classic-6",
    category: "经典迎春",
    title: "春风得意千条绿",
    upperLine: "春风得意千条绿",
    lowerLine: "瑞雪兆丰万户欢",
    horizontalScroll: "瑞气祥云",
    recommendedFont: "shi-chen",
  },
  {
    id: "study-3",
    category: "书香雅居",
    title: "竹影扫阶尘不动",
    upperLine: "竹影扫阶尘不动",
    lowerLine: "茶烟出户韵偏长",
    horizontalScroll: "清风雅韵",
    recommendedFont: "ou-kai",
  },
  {
    id: "study-4",
    category: "书香雅居",
    title: "案上诗书承古意",
    upperLine: "案上诗书承古意",
    lowerLine: "窗前梅柳报春声",
    horizontalScroll: "书香致远",
    recommendedFont: "cao-quan",
  },
  {
    id: "study-5",
    category: "书香雅居",
    title: "静听松风烹雪水",
    upperLine: "静听松风烹雪水",
    lowerLine: "闲翻古帖品兰香",
    horizontalScroll: "兰亭雅集",
    recommendedFont: "shi-chen",
  },
  {
    id: "study-6",
    category: "书香雅居",
    title: "云山入画清心境",
    upperLine: "云山入画清心境",
    lowerLine: "翰墨生春润岁华",
    horizontalScroll: "清雅安然",
    recommendedFont: "xing-shu",
  },
  {
    id: "house-2",
    category: "乔迁纳福",
    title: "莺迁乔木春风暖",
    upperLine: "莺迁乔木春风暖",
    lowerLine: "燕入华堂福泽长",
    horizontalScroll: "乔迁之喜",
    recommendedFont: "yan-kai",
  },
  {
    id: "house-3",
    category: "乔迁纳福",
    title: "新居焕彩千般好",
    upperLine: "新居焕彩千般好",
    lowerLine: "吉宅生辉百事兴",
    horizontalScroll: "家和万兴",
    recommendedFont: "ou-kai",
  },
  {
    id: "house-4",
    category: "乔迁纳福",
    title: "门庭纳瑞祥云绕",
    upperLine: "门庭纳瑞祥云绕",
    lowerLine: "庭院生春喜气盈",
    horizontalScroll: "紫气东来",
    recommendedFont: "cao-quan",
  },
  {
    id: "house-5",
    category: "乔迁纳福",
    title: "良辰吉日迁新址",
    upperLine: "良辰吉日迁新址",
    lowerLine: "瑞气春风满华堂",
    horizontalScroll: "祥居纳福",
    recommendedFont: "xing-shu",
  },
  {
    id: "biz-2",
    category: "商铺兴隆",
    title: "春风浩荡财源茂",
    upperLine: "春风浩荡财源茂",
    lowerLine: "瑞气氤氲骏业兴",
    horizontalScroll: "大展宏图",
    recommendedFont: "yan-kai",
  },
  {
    id: "biz-3",
    category: "商铺兴隆",
    title: "诚信经营千客赞",
    upperLine: "诚信经营千客赞",
    lowerLine: "和衷共济四时春",
    horizontalScroll: "客似云来",
    recommendedFont: "ou-kai",
  },
  {
    id: "biz-4",
    category: "商铺兴隆",
    title: "红梅报喜财源广",
    upperLine: "红梅报喜财源广",
    lowerLine: "瑞雪迎春商道通",
    horizontalScroll: "招财进宝",
    recommendedFont: "shi-chen",
  },
  {
    id: "biz-5",
    category: "商铺兴隆",
    title: "宏图大展千秋盛",
    upperLine: "宏图大展千秋盛",
    lowerLine: "骏业日新四海荣",
    horizontalScroll: "日进斗金",
    recommendedFont: "xing-shu",
  },
  {
    id: "peace-1",
    category: "平安喜乐",
    title: "岁岁平安添锦绣",
    upperLine: "岁岁平安添锦绣",
    lowerLine: "年年喜乐纳祯祥",
    horizontalScroll: "平安喜乐",
    recommendedFont: "ou-kai",
  },
  {
    id: "peace-2",
    category: "平安喜乐",
    title: "身健心宽无俗累",
    upperLine: "身健心宽无俗累",
    lowerLine: "财丰业顺有余欢",
    horizontalScroll: "安康顺遂",
    recommendedFont: "yan-kai",
  },
  {
    id: "peace-3",
    category: "平安喜乐",
    title: "福寿康宁常作伴",
    upperLine: "福寿康宁常作伴",
    lowerLine: "财源广进自盈门",
    horizontalScroll: "福禄安康",
    recommendedFont: "cao-quan",
  },
  {
    id: "peace-4",
    category: "平安喜乐",
    title: "春夏秋冬皆顺意",
    upperLine: "春夏秋冬皆顺意",
    lowerLine: "东西南北尽来财",
    horizontalScroll: "招财纳福",
    recommendedFont: "xing-shu",
  },
  {
    id: "peace-5",
    category: "平安喜乐",
    title: "三餐烟火暖",
    upperLine: "三餐烟火暖",
    lowerLine: "四季安康长",
    horizontalScroll: "岁岁平安",
    recommendedFont: "shi-chen",
  },
  {
    id: "peace-6",
    category: "平安喜乐",
    title: "出入平安多吉庆",
    upperLine: "出入平安多吉庆",
    lowerLine: "起居康泰永舒心",
    horizontalScroll: "顺风顺水",
    recommendedFont: "ou-kai",
  },
  {
    id: "fun-1",
    category: "新潮逗趣",
    title: "吃嘛嘛香不长肉",
    upperLine: "吃嘛嘛香不长肉",
    lowerLine: "干啥啥顺早发财",
    horizontalScroll: "暴富不胖",
    recommendedFont: "xing-shu",
  },
  {
    id: "fun-2",
    category: "新潮逗趣",
    title: "早睡早起身体好",
    upperLine: "早睡早起身体好",
    lowerLine: "多福多金烦恼消",
    horizontalScroll: "快乐无边",
    recommendedFont: "xing-shu",
  },
  {
    id: "fun-3",
    category: "新潮逗趣",
    title: "代码无错上线顺",
    upperLine: "代码无错上线顺",
    lowerLine: "需求不改准点归",
    horizontalScroll: "全线飘绿",
    recommendedFont: "ou-kai",
  },
  {
    id: "fun-4",
    category: "新潮逗趣",
    title: "卡里余额天天涨",
    upperLine: "卡里余额天天涨",
    lowerLine: "头上秀发根根牢",
    horizontalScroll: "发量惊人",
    recommendedFont: "yan-kai",
  },
  {
    id: "fun-5",
    category: "新潮逗趣",
    title: "水逆退散好运聚",
    upperLine: "水逆退散好运聚",
    lowerLine: "锦鲤附体笑声多",
    horizontalScroll: "欧气满满",
    recommendedFont: "xing-shu",
  },
  {
    id: "fun-6",
    category: "新潮逗趣",
    title: "少熬夜多挣票子",
    upperLine: "少熬夜多挣票子",
    lowerLine: "常开心永保童心",
    horizontalScroll: "躺赢人生",
    recommendedFont: "cao-quan",
  },
];

export const CRAFT_OPTIONS: {
  id: CraftType;
  name: string;
  desc: string;
  priceDelta: number;
}[] = [
  {
    id: "handwritten",
    name: "名家/习书者亲笔手写",
    desc: "按您选定的隶书/楷书体态毛笔亲写，附真实篆刻印章",
    priceDelta: 98,
  },
  {
    id: "fine-print",
    name: "宣纸高清艺术微喷",
    desc: "还原墨韵笔锋与洒金质感，性价比高、适合批量馈赠",
    priceDelta: 38,
  },
];

export const SIZE_OPTIONS: {
  id: SizeSpecId;
  name: string;
  dimensions: string;
  priceDelta: number;
}[] = [
  {
    id: "study-68",
    name: "书房雅联",
    dimensions: "68 × 13 cm（适合卧室/书房/五言）",
    priceDelta: 0,
  },
  {
    id: "standard-104",
    name: "常规入户门联",
    dimensions: "104 × 17 cm（适合商品房入户门）",
    priceDelta: 20,
  },
  {
    id: "grand-138",
    name: "大门宽幅堂联",
    dimensions: "138 × 23 cm（适合别墅/庭院/商铺大门）",
    priceDelta: 48,
  },
];

export const MATERIAL_OPTIONS: {
  id: PaperMaterialId;
  name: string;
  desc: string;
  priceDelta: number;
}[] = [
  {
    id: "wannianhong",
    name: "加厚万年红宣纸",
    desc: "不易褪色、质感挺括",
    priceDelta: 0,
  },
  {
    id: "sajin-xuan",
    name: "手洒金箔蜡染宣纸",
    desc: "表面金箔闪耀、防潮耐晒",
    priceDelta: 18,
  },
  {
    id: "silk-mounted",
    name: "传统绫绢托裱款",
    desc: "垂感极佳，可直接悬贴或收藏",
    priceDelta: 56,
  },
];

export function calculateUnitPrice(
  craftType: CraftType,
  sizeSpec: SizeSpecId,
  paperMaterial: PaperMaterialId
): number {
  const craft = CRAFT_OPTIONS.find((c) => c.id === craftType)?.priceDelta ?? 38;
  const size = SIZE_OPTIONS.find((s) => s.id === sizeSpec)?.priceDelta ?? 0;
  const mat =
    MATERIAL_OPTIONS.find((m) => m.id === paperMaterial)?.priceDelta ?? 0;
  return craft + size + mat;
}
