export const ITEM_STATUSES = ["In Stock", "Out of Stock"] as const;

export type ItemStatus = (typeof ITEM_STATUSES)[number];

export const LOW_STOCK_THRESHOLD = 5;

/** Graph lines turn red and a top alert is shown at or below this quantity. */
export const GRAPH_ALERT_THRESHOLD = 2;

/** One timestamped quantity reading, stored under users/{uid}/inventory/{itemId}/history. */
export type QuantityReading = {
  id: string;
  quantity: number;
  recordedAt: string | null;
};

export const STATUS_LABEL: Record<ItemStatus, string> = {
  "In Stock": "In Stock",
  "Out of Stock": "Out of Stock",
};

export type InventoryItem = {
  id: string;
  name: string;
  quantity: number;
  category: string;
  status: ItemStatus;
  createdAt: string | null;
  updatedAt: string | null;
};

export type InventoryItemInput = {
  name: string;
  quantity: number;
  category: string;
  status: ItemStatus;
};

export type StatusFilter = "all" | ItemStatus | "low_stock";

export function statusFromQuantity(quantity: number): ItemStatus {
  return quantity > 0 ? "In Stock" : "Out of Stock";
}

/**
 * Quantity drives status:
 * - 0 => Out of Stock
 * - > 0 => In Stock
 * Negative quantities are clamped to 0.
 */
export function normalizeInventoryFields(input: {
  name: string;
  quantity: number;
  category?: string;
  status?: ItemStatus;
}): InventoryItemInput {
  const quantity = Math.max(0, Math.trunc(Number.isFinite(input.quantity) ? input.quantity : 0));

  return {
    name: input.name.trim(),
    quantity,
    category: (input.category ?? "").trim(),
    status: statusFromQuantity(quantity),
  };
}

/** Prefer quantity-derived status so UI stays consistent with security rules. */
export function parseStoredStatus(_value: unknown, quantity: number): ItemStatus {
  return statusFromQuantity(quantity);
}

export function isLowStock(item: Pick<InventoryItem, "quantity" | "status">) {
  return (
    item.status === "In Stock" &&
    item.quantity > 0 &&
    item.quantity <= LOW_STOCK_THRESHOLD
  );
}
