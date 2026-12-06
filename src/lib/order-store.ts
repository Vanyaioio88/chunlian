import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { calculateUnitPrice } from "@/data/couplets";
import type {
  CoupletConfig,
  CoupletOrder,
  OrderSpec,
  OrderStatus,
} from "@/types/chunlian";

const DATA_DIR = path.join(process.cwd(), "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");
const IMAGES_DIR = path.join(DATA_DIR, "order-images");

async function ensureStorage(): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await mkdir(IMAGES_DIR, { recursive: true });
}

export async function listOrders(): Promise<CoupletOrder[]> {
  await ensureStorage();
  try {
    const raw = await readFile(ORDERS_FILE, "utf8");
    const parsed = JSON.parse(raw) as CoupletOrder[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveOrders(orders: CoupletOrder[]): Promise<void> {
  await ensureStorage();
  await writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf8");
}

function generateOrderId(): string {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `CL27${mm}${dd}-${rand}`;
}

export interface CreateOrderInput {
  config: CoupletConfig;
  spec: OrderSpec;
  customerName: string;
  contactInfo: string;
  shippingAddress: string;
  notes?: string;
  previewDataUrl?: string;
}

export async function createOrder(
  input: CreateOrderInput
): Promise<CoupletOrder> {
  await ensureStorage();
  const id = generateOrderId();

  const quantity = Math.max(1, Math.min(99, Math.floor(input.spec.quantity)));
  const unitPrice = calculateUnitPrice(
    input.spec.craftType,
    input.spec.sizeSpec,
    input.spec.paperMaterial
  );
  const totalPrice = unitPrice * quantity;

  let hasImage = false;
  if (
    input.previewDataUrl &&
    input.previewDataUrl.startsWith("data:image/png;base64,")
  ) {
    const base64 = input.previewDataUrl.replace(
      /^data:image\/png;base64,/,
      ""
    );
    const buffer = Buffer.from(base64, "base64");
    if (buffer.length > 0 && buffer.length < 15 * 1024 * 1024) {
      await writeFile(path.join(IMAGES_DIR, `${id}.png`), buffer);
      hasImage = true;
    }
  }

  const order: CoupletOrder = {
    id,
    createdAt: new Date().toISOString(),
    status: "pending",
    config: input.config,
    spec: {
      ...input.spec,
      quantity,
    },
    unitPrice,
    totalPrice,
    customerName: input.customerName.trim(),
    contactInfo: input.contactInfo.trim(),
    shippingAddress: input.shippingAddress.trim(),
    notes: (input.notes ?? "").trim(),
    imageUrl: hasImage ? `/api/orders/${id}/image` : "",
  };

  const existing = await listOrders();
  await saveOrders([order, ...existing]);
  return order;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<CoupletOrder | null> {
  const existing = await listOrders();
  const idx = existing.findIndex((o) => o.id === id);
  if (idx === -1) return null;

  const updated: CoupletOrder = { ...existing[idx], status };
  existing[idx] = updated;
  await saveOrders(existing);
  return updated;
}

export async function deleteOrder(id: string): Promise<boolean> {
  const existing = await listOrders();
  const filtered = existing.filter((o) => o.id !== id);
  if (filtered.length === existing.length) return false;
  await saveOrders(filtered);
  try {
    await rm(path.join(IMAGES_DIR, `${id}.png`), { force: true });
  } catch {
    // Ignore missing file
  }
  return true;
}

export async function readOrderImage(id: string): Promise<Buffer | null> {
  if (!/^[A-Za-z0-9-]+$/.test(id)) return null;
  try {
    return await readFile(path.join(IMAGES_DIR, `${id}.png`));
  } catch {
    return null;
  }
}
