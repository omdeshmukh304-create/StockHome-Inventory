import {
  normalizeInventoryFields,
  type InventoryItemInput,
  type ItemStatus,
} from "@/types/inventory";

export type FieldErrors = Partial<
  Record<"name" | "quantity" | "category" | "email" | "password" | "confirmPassword", string>
>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateInventoryForm(input: {
  name: string;
  quantity: string;
  category: string;
  status?: ItemStatus;
}): { ok: true; value: InventoryItemInput } | { ok: false; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const name = input.name.trim();
  const category = input.category.trim();
  const quantityText = input.quantity.trim();

  if (!name) {
    errors.name = "Item name is required.";
  } else if (name.length > 80) {
    errors.name = "Item name must be 80 characters or fewer.";
  }

  if (!quantityText) {
    errors.quantity = "Quantity is required.";
  } else if (quantityText.startsWith("-")) {
    errors.quantity = "Quantity cannot be negative.";
  } else if (!/^\d+$/.test(quantityText)) {
    errors.quantity = "Quantity must be a whole number, 0 or greater.";
  } else if (Number(quantityText) > 1_000_000) {
    errors.quantity = "Quantity is too large.";
  }

  if (category.length > 40) {
    errors.category = "Category must be 40 characters or fewer.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: normalizeInventoryFields({
      name,
      quantity: Number(quantityText),
      category,
    }),
  };
}

export function validateAuthForm(input: {
  email: string;
  password: string;
  confirmPassword?: string;
  mode: "login" | "signup";
}): { ok: true; email: string; password: string } | { ok: false; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const email = input.email.trim();

  if (!email) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!input.password) {
    errors.password = "Password is required.";
  } else if (input.password.length < 6) {
    errors.password = "Use at least 6 characters.";
  }

  if (input.mode === "signup") {
    if (!input.confirmPassword) {
      errors.confirmPassword = "Confirm your password.";
    } else if (input.confirmPassword !== input.password) {
      errors.confirmPassword = "Passwords do not match.";
    }
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, email, password: input.password };
}
