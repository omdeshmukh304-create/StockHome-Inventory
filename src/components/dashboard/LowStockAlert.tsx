import { LOW_STOCK_THRESHOLD } from "@/types/inventory";

type LowStockAlertProps = {
  count: number;
  sampleNames?: string[];
};

export function LowStockAlert({ count, sampleNames = [] }: LowStockAlertProps) {
  if (count <= 0) {
    return null;
  }

  const preview =
    sampleNames.length > 0
      ? ` Examples: ${sampleNames.slice(0, 3).join(", ")}${sampleNames.length > 3 ? "…" : ""}.`
      : "";

  return (
    <aside className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-950 sm:px-5">
      <p className="font-medium">Low stock warning</p>
      <p className="mt-1 leading-6 text-amber-900/90">
        {count} {count === 1 ? "item has" : "items have"} quantity between 1 and{" "}
        {LOW_STOCK_THRESHOLD}.{preview}
      </p>
    </aside>
  );
}
