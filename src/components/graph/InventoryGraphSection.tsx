"use client";

import { useMemo, useState } from "react";
import { InventoryLineChart, GRAPH_GREEN, GRAPH_RED } from "@/components/graph/InventoryLineChart";
import { SelectField } from "@/components/ui/SelectField";
import { Spinner } from "@/components/ui/Spinner";
import { buildSeries } from "@/lib/graph";
import {
  GRAPH_ALERT_THRESHOLD,
  type InventoryItem,
  type QuantityReading,
} from "@/types/inventory";

type InventoryGraphSectionProps = {
  items: InventoryItem[];
  histories: Record<string, QuantityReading[]>;
  historyError: string | null;
  loading: boolean;
};

const ALL = "all";
const UNCATEGORIZED = "__uncategorized";

export function InventoryGraphSection({
  items,
  histories,
  historyError,
  loading,
}: InventoryGraphSectionProps) {
  const [categoryFilter, setCategoryFilter] = useState(ALL);

  const categories = useMemo(
    () =>
      Array.from(
        new Set(items.map((item) => item.category).filter((category) => category.length > 0)),
      ).sort((a, b) => a.localeCompare(b)),
    [items],
  );

  const categoryOptions = [
    { value: ALL, label: "All categories" },
    ...(items.some((item) => item.category.trim().length === 0)
      ? [{ value: UNCATEGORIZED, label: "Uncategorized" }]
      : []),
    ...categories.map((category) => ({ value: category, label: category })),
  ];

  const visibleItems = useMemo(
    () =>
      items.filter((item) =>
        categoryFilter === ALL
          ? true
          : categoryFilter === UNCATEGORIZED
            ? item.category.trim().length === 0
            : item.category === categoryFilter,
      ),
    [categoryFilter, items],
  );

  return (
    <section
      id="graph"
      className="rounded-2xl border border-line bg-card p-4 shadow-sm sm:p-6"
    >
      <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-base font-semibold tracking-tight">Stock graph</h2>
          <p className="mt-1 text-sm text-muted">
            One live line per inventory item. Updates appear as soon as stock changes.
          </p>
        </div>
        <p className="flex items-center gap-2 text-xs text-muted">
          <span className="inline-block h-2 w-2 rounded-full" style={{ background: GRAPH_GREEN }} />
          Above {GRAPH_ALERT_THRESHOLD}
          <span className="ml-2 inline-block h-2 w-2 rounded-full" style={{ background: GRAPH_RED }} />
          At or below {GRAPH_ALERT_THRESHOLD} (alert)
        </p>
      </div>

      <div className="mb-5 flex flex-wrap items-end gap-3">
        <div className="w-full sm:w-64">
          <SelectField
            id="graph-category"
            label="Category"
            value={categoryFilter}
            options={categoryOptions}
            onChange={(event) => setCategoryFilter(event.target.value)}
          />
        </div>
        <p className="pb-3 text-sm text-muted">
          Showing {visibleItems.length} of {items.length} {items.length === 1 ? "item" : "items"}
        </p>
      </div>

      {historyError ? (
        <p className="mb-4 rounded-lg border border-danger/30 bg-red-50 px-4 py-3 text-sm text-danger">
          {historyError}
        </p>
      ) : null}

      {loading ? (
        <Spinner label="Loading graphs" />
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-background px-4 py-12 text-center">
          <p className="font-medium">No graphs yet</p>
          <p className="mt-1 text-sm text-muted">Add an inventory item to start its live graph.</p>
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-background px-4 py-10 text-center text-sm text-muted">
          No items in this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {visibleItems.map((item) => {
            const isCritical = item.quantity <= GRAPH_ALERT_THRESHOLD;
            const points = buildSeries(histories[item.id] ?? [], item);

            return (
              <article
                key={item.id}
                className={`min-w-0 rounded-xl border bg-background p-4 ${
                  isCritical ? "border-red-300" : "border-line"
                }`}
              >
                <header className="mb-3 flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold">{item.name}</h3>
                    <p className="text-xs text-muted">
                      {item.category.trim().length > 0 ? item.category : "Uncategorized"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold tabular-nums">{item.quantity}</p>
                    <span
                      className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium ring-1 ${
                        isCritical
                          ? "bg-red-50 text-danger ring-red-200"
                          : "bg-emerald-50 text-emerald-800 ring-emerald-200"
                      }`}
                    >
                      {isCritical ? "Alert: at or below 2" : "Healthy"}
                    </span>
                  </div>
                </header>

                <InventoryLineChart
                  name={item.name}
                  points={points}
                  threshold={GRAPH_ALERT_THRESHOLD}
                />
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
