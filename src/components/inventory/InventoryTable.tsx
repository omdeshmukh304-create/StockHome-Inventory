"use client";

import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatTimestamp } from "@/lib/format";
import {
  isLowStock,
  STATUS_LABEL,
  type InventoryItem,
  type ItemStatus,
} from "@/types/inventory";

type InventoryTableProps = {
  items: InventoryItem[];
  pendingId?: string | null;
  onQuantityChange: (item: InventoryItem, quantity: number) => void;
  onStatusChange: (item: InventoryItem, status: ItemStatus) => void;
  onEdit: (item: InventoryItem) => void;
  onDelete: (item: InventoryItem) => void;
};

export function InventoryTable({
  items,
  pendingId = null,
  onQuantityChange,
  onStatusChange,
  onEdit,
  onDelete,
}: InventoryTableProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line bg-background px-4 py-12 text-center">
        <p className="font-medium">No inventory items found</p>
        <p className="mt-1 text-sm text-muted">
          Try another search, clear the category filter, or add a new item.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="-mx-1 overflow-x-auto md:mx-0">
        <div className="hidden min-w-[44rem] overflow-hidden rounded-xl border border-line md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-background text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Item Name</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Quantity</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Created Date</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const busy = pendingId === item.id;
                const low = isLowStock(item);
                return (
                  <tr
                    key={item.id}
                    className={`border-t border-line align-middle ${
                      low ? "bg-amber-50/70" : "bg-card"
                    }`}
                  >
                    <td className="px-4 py-3 font-medium">
                      <div className="flex flex-col gap-1">
                        <span>{item.name}</span>
                        {low ? (
                          <span className="text-xs font-medium text-warning">
                            Low stock warning
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {item.category || "Uncategorized"}
                    </td>
                    <td className="px-4 py-3">
                      <QuantityControl
                        item={item}
                        disabled={busy}
                        onQuantityChange={onQuantityChange}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <StatusControl
                        item={item}
                        disabled={busy}
                        onStatusChange={onStatusChange}
                      />
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {formatTimestamp(item.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={busy}
                          onClick={() => onEdit(item)}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busy}
                          onClick={() => onDelete(item)}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <ul className="flex flex-col gap-3 md:hidden">
        {items.map((item) => {
          const busy = pendingId === item.id;
          const low = isLowStock(item);
          return (
            <li
              key={item.id}
              className={`rounded-xl border p-4 ${
                low
                  ? "border-amber-200 bg-amber-50/80"
                  : "border-line bg-card"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="mt-1 text-sm text-muted">
                    {item.category || "Uncategorized"}
                  </p>
                  {low ? (
                    <p className="mt-2 text-xs font-medium text-warning">
                      Low stock: quantity is {item.quantity}
                    </p>
                  ) : null}
                </div>
                <StatusBadge status={item.status} lowStock={low} />
              </div>
              <div className="mt-4 flex flex-col gap-3">
                <QuantityControl
                  item={item}
                  disabled={busy}
                  onQuantityChange={onQuantityChange}
                />
                <StatusControl
                  item={item}
                  disabled={busy}
                  onStatusChange={onStatusChange}
                />
                <p className="text-xs text-muted">
                  Created {formatTimestamp(item.createdAt)}
                </p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={busy}
                    onClick={() => onEdit(item)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={busy}
                    onClick={() => onDelete(item)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function QuantityControl({
  item,
  disabled,
  onQuantityChange,
}: {
  item: InventoryItem;
  disabled: boolean;
  onQuantityChange: (item: InventoryItem, quantity: number) => void;
}) {
  return (
    <div className="inline-flex items-center rounded-lg border border-line bg-card">
      <button
        type="button"
        className="h-9 w-9 text-lg disabled:opacity-40"
        disabled={disabled || item.quantity <= 0}
        onClick={() => onQuantityChange(item, item.quantity - 1)}
        aria-label={`Decrease quantity of ${item.name}`}
      >
        −
      </button>
      <span className="min-w-8 text-center text-sm font-medium tabular-nums">
        {disabled ? "…" : item.quantity}
      </span>
      <button
        type="button"
        className="h-9 w-9 text-lg disabled:opacity-40"
        disabled={disabled}
        onClick={() => onQuantityChange(item, item.quantity + 1)}
        aria-label={`Increase quantity of ${item.name}`}
      >
        +
      </button>
    </div>
  );
}

function StatusControl({
  item,
  disabled,
  onStatusChange,
}: {
  item: InventoryItem;
  disabled: boolean;
  onStatusChange: (item: InventoryItem, status: ItemStatus) => void;
}) {
  return (
    <div className="flex flex-col items-start gap-2">
      <label className="sr-only" htmlFor={`status-${item.id}`}>
        Status for {item.name}
      </label>
      <select
        id={`status-${item.id}`}
        className="h-9 max-w-full rounded-lg border border-line bg-card px-2 text-sm"
        value={item.status}
        disabled={disabled}
        onChange={(event) => onStatusChange(item, event.target.value as ItemStatus)}
      >
        <option value="In Stock">{STATUS_LABEL["In Stock"]}</option>
        <option value="Out of Stock">{STATUS_LABEL["Out of Stock"]}</option>
      </select>
      <span className="hidden md:inline">
        <StatusBadge status={item.status} lowStock={isLowStock(item)} />
      </span>
    </div>
  );
}
