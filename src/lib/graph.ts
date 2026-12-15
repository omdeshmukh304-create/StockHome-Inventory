import type { InventoryItem, QuantityReading } from "@/types/inventory";

export type SeriesPoint = {
  quantity: number;
  /** ISO time of the update, or null when unknown. */
  at: string | null;
};

/**
 * Readings for one item, oldest first, ending with the item's current quantity.
 * Items created before history existed get a single point from their current state.
 */
export function buildSeries(
  readings: QuantityReading[],
  item: Pick<InventoryItem, "quantity" | "updatedAt" | "createdAt">,
): SeriesPoint[] {
  const points: SeriesPoint[] = readings.map((reading) => ({
    quantity: reading.quantity,
    at: reading.recordedAt,
  }));

  const last = points[points.length - 1];
  if (!last || last.quantity !== item.quantity) {
    points.push({
      quantity: item.quantity,
      at: item.updatedAt ?? item.createdAt ?? new Date().toISOString(),
    });
  }

  return points;
}

/**
 * Horizontal position of each point as a 0..1 fraction.
 * Uses time spacing when every point has a timestamp, otherwise even spacing.
 */
export function computeXFractions(points: SeriesPoint[]): number[] {
  const times = points.map((point) => (point.at ? Date.parse(point.at) : Number.NaN));

  if (!times.every((time) => Number.isFinite(time))) {
    return points.map((_, index) =>
      points.length === 1 ? 0.5 : index / (points.length - 1),
    );
  }

  const min = Math.min(...times);
  const max = Math.max(...times);
  if (max === min) {
    return times.map(() => 0.5);
  }

  return times.map((time) => (time - min) / (max - min));
}
