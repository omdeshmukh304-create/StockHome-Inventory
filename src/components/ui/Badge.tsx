import type { ItemStatus } from "@/types/inventory";
import { STATUS_LABEL } from "@/types/inventory";

type BadgeProps = {
  status: ItemStatus;
  lowStock?: boolean;
};

export function StatusBadge({ status, lowStock = false }: BadgeProps) {
  const inStock = status === "In Stock";

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span
        className={`inline-flex rounded-md px-2.5 py-1 text-xs font-medium ${
          inStock
            ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
            : "bg-stone-100 text-stone-700 ring-1 ring-stone-200"
        }`}
      >
        {STATUS_LABEL[status]}
      </span>
      {lowStock ? (
        <span className="inline-flex rounded-md bg-amber-50 px-2.5 py-1 text-xs font-medium text-warning ring-1 ring-amber-200">
          Low stock
        </span>
      ) : null}
    </span>
  );
}
