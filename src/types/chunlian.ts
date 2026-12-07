export type CalligraphyStyleId =
  | "ou-kai"
  | "yan-kai"
  | "cao-quan"
  | "shi-chen"
  | "xing-shu";

export type PaperStyleId =
  | "cinnabar"
  | "gilt-speckled"
  | "antique-red"
  | "imperial-cloud";

export type InkColorId = "ink-black" | "gold-leaf" | "bronze-gold";

export type BorderStyleId = "none" | "gold-line" | "cloud-fret";

export type FuStyleId = "upright" | "inverted" | "none";

export type LayoutDirection = "traditional" | "modern";

export type ScriptVariant = "traditional" | "simplified";

export type PreviewSceneMode = "door-scene" | "print-sheet";

export type DoorSceneVariant = "palace" | "jiangnan-snow" | "courtyard";

export type PrintSheetVariant = "brocade" | "shanshui" | "qingming";

export interface CoupletConfig {
  upperLine: string;
  lowerLine: string;
  horizontalScroll: string;
  fuChar: string;
  fuStyle: FuStyleId;
  fontStyle: CalligraphyStyleId;
  paperStyle: PaperStyleId;
  inkColor: InkColorId;
  borderStyle: BorderStyleId;
  layoutDirection: LayoutDirection;
  scriptVariant: ScriptVariant;
  signatureText: string;
  sealText: string;
  showSeal: boolean;
}

export interface CoupletPreset {
  id: string;
  category:
    | "丁未羊年"
    | "经典迎春"
    | "平安喜乐"
    | "新潮逗趣"
    | "书香雅居"
    | "乔迁纳福"
    | "商铺兴隆";
  title: string;
  upperLine: string;
  lowerLine: string;
  horizontalScroll: string;
  recommendedFont: CalligraphyStyleId;
  note?: string;
}

export type CraftType = "handwritten" | "fine-print";
export type SizeSpecId = "study-68" | "standard-104" | "grand-138";
export type PaperMaterialId = "wannianhong" | "sajin-xuan" | "silk-mounted";

export type OrderStatus = "pending" | "writing" | "shipped";

export interface OrderSpec {
  craftType: CraftType;
  sizeSpec: SizeSpecId;
  paperMaterial: PaperMaterialId;
  quantity: number;
}

export interface CoupletOrder {
  id: string;
  createdAt: string;
  status: OrderStatus;
  config: CoupletConfig;
  spec: OrderSpec;
  unitPrice: number;
  totalPrice: number;
  customerName: string;
  contactInfo: string;
  shippingAddress: string;
  notes: string;
  imageUrl: string;
}
