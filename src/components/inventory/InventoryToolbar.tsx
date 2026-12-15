"use client";

import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";

type InventoryToolbarProps = {
  query: string;
  category: string;
  categories: string[];
  resultCount: number;
  totalCount: number;
  onQueryChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onClearFilters: () => void;
  onAddItem: () => void;
};

export function InventoryToolbar({
  query,
  category,
  categories,
  resultCount,
  totalCount,
  onQueryChange,
  onCategoryChange,
  onClearFilters,
  onAddItem,
}: InventoryToolbarProps) {
  const filtersActive = query.trim().length > 0 || category !== "all";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid flex-1 gap-3 sm:grid-cols-2">
          <TextField
            label="Search by name"
            name="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Type an item name"
            autoComplete="off"
          />
          <SelectField
            label="Filter by category"
            name="categoryFilter"
            value={category}
            onChange={(event) => onCategoryChange(event.target.value)}
            options={[
              { value: "all", label: "All categories" },
              { value: "__uncategorized", label: "Uncategorized" },
              ...categories.map((entry) => ({ value: entry, label: entry })),
            ]}
          />
        </div>
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-end lg:w-auto lg:flex-col xl:flex-row">
          {filtersActive ? (
            <Button variant="secondary" className="w-full sm:w-auto" onClick={onClearFilters}>
              Clear filters
            </Button>
          ) : null}
          <Button className="w-full sm:w-auto" onClick={onAddItem}>
            Add New Item
          </Button>
        </div>
      </div>
      <p className="text-xs text-muted sm:text-sm">
        Showing {resultCount} of {totalCount} items
        {filtersActive ? " (filtered)" : ""}.
      </p>
    </div>
  );
}
