"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { validateInventoryForm, type FieldErrors } from "@/lib/validation";
import {
  STATUS_LABEL,
  statusFromQuantity,
  type InventoryItem,
  type InventoryItemInput,
  type ItemStatus,
} from "@/types/inventory";

type ItemFormProps = {
  initial?: InventoryItem | null;
  categories: string[];
  submitLabel: string;
  submitting?: boolean;
  onSubmit: (value: InventoryItemInput) => Promise<void>;
  onCancel?: () => void;
};

export function ItemForm({
  initial,
  categories,
  submitLabel,
  submitting = false,
  onSubmit,
  onCancel,
}: ItemFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [quantity, setQuantity] = useState(initial ? String(initial.quantity) : "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [errors, setErrors] = useState<FieldErrors>({});

  const parsedQuantity = useMemo(() => {
    if (!/^\d+$/.test(quantity.trim())) {
      return null;
    }
    return Number(quantity.trim());
  }, [quantity]);

  const derivedStatus: ItemStatus =
    parsedQuantity === null ? "In Stock" : statusFromQuantity(parsedQuantity);

  function clearFieldError(field: keyof FieldErrors) {
    setErrors((current) => {
      if (!current[field]) {
        return current;
      }
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function handleStatusChange(nextStatus: ItemStatus) {
    if (nextStatus === "Out of Stock") {
      setQuantity("0");
      clearFieldError("quantity");
      return;
    }

    if (parsedQuantity === null || parsedQuantity === 0) {
      setQuantity("1");
      clearFieldError("quantity");
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateInventoryForm({
      name,
      quantity,
      category,
      status: derivedStatus,
    });

    if (!result.ok) {
      setErrors(result.errors);
      return;
    }

    setErrors({});

    try {
      await onSubmit(result.value);
    } catch {
      return;
    }

    if (!initial) {
      setName("");
      setQuantity("");
      setCategory("");
    }
  }

  const listId = initial ? `edit-categories-${initial.id}` : "inventory-categories";

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
      <TextField
        label="Item name"
        name={initial ? `edit-name-${initial.id}` : "name"}
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          clearFieldError("name");
        }}
        error={errors.name}
        placeholder="Packing tape"
        required
        maxLength={80}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Quantity"
          name={initial ? `edit-quantity-${initial.id}` : "quantity"}
          inputMode="numeric"
          value={quantity}
          onChange={(event) => {
            setQuantity(event.target.value);
            clearFieldError("quantity");
          }}
          error={errors.quantity}
          placeholder="0"
          required
          hint="Use 0 or a whole number. Negatives are not allowed."
        />
        <SelectField
          label="Status"
          name={initial ? `edit-status-${initial.id}` : "status"}
          value={derivedStatus}
          onChange={(event) => handleStatusChange(event.target.value as ItemStatus)}
          options={[
            { value: "In Stock", label: STATUS_LABEL["In Stock"] },
            { value: "Out of Stock", label: STATUS_LABEL["Out of Stock"] },
          ]}
        />
      </div>
      <p className="text-xs text-muted">
        Status follows quantity automatically: 0 is Out of Stock, anything above 0 is In Stock.
      </p>
      <TextField
        label="Category"
        name={initial ? `edit-category-${initial.id}` : "category"}
        value={category}
        onChange={(event) => {
          setCategory(event.target.value);
          clearFieldError("category");
        }}
        error={errors.category}
        placeholder="Optional"
        list={listId}
        maxLength={40}
      />
      <datalist id={listId}>
        {categories.map((entry) => (
          <option key={entry} value={entry} />
        ))}
      </datalist>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button variant="secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
