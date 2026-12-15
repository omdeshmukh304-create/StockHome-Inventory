"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toErrorMessage } from "@/lib/errors";
import {
  createInventoryItem,
  deleteInventoryItem,
  subscribeInventoryItems,
  updateInventoryItem,
  updateInventoryQuantity,
  updateInventoryStatus,
} from "@/lib/firebase/inventory";
import type { InventoryItem, InventoryItemInput, ItemStatus } from "@/types/inventory";

type InventoryHook = {
  items: InventoryItem[];
  loading: boolean;
  mutating: boolean;
  pendingId: string | null;
  error: string | null;
  success: string | null;
  clearError: () => void;
  clearSuccess: () => void;
  clearMessages: () => void;
  createItem: (input: InventoryItemInput) => Promise<void>;
  updateItem: (itemId: string, input: InventoryItemInput) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  updateStatus: (
    itemId: string,
    status: ItemStatus,
    currentQuantity: number,
  ) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
};

export function useInventory(uid: string | undefined): InventoryHook {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(Boolean(uid));
  const [mutating, setMutating] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const successTimer = useRef<number | null>(null);

  const showSuccess = useCallback((message: string) => {
    setSuccess(message);
    if (successTimer.current) {
      window.clearTimeout(successTimer.current);
    }
    successTimer.current = window.setTimeout(() => {
      setSuccess(null);
    }, 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (successTimer.current) {
        window.clearTimeout(successTimer.current);
      }
    };
  }, []);

  // Realtime: the Firestore listener pushes every change (including our own writes).
  useEffect(() => {
    if (!uid) {
      return;
    }

    return subscribeInventoryItems(
      uid,
      (nextItems) => {
        setItems(nextItems);
        setError(null);
        setLoading(false);
      },
      (listenError) => {
        setError(toErrorMessage(listenError));
        setLoading(false);
      },
    );
  }, [uid]);

  async function run(
    action: () => Promise<void>,
    successMessage: string,
    itemId?: string,
  ) {
    if (!uid) {
      throw new Error("You need to be signed in to change inventory.");
    }

    setMutating(true);
    setError(null);
    setSuccess(null);
    if (itemId) {
      setPendingId(itemId);
    }

    try {
      await action();
      showSuccess(successMessage);
    } catch (actionError) {
      const message = toErrorMessage(actionError);
      setError(message);
      throw new Error(message);
    } finally {
      setMutating(false);
      setPendingId(null);
    }
  }

  return {
    items: uid ? items : [],
    loading: uid ? loading : false,
    mutating,
    pendingId,
    error,
    success,
    clearError: () => setError(null),
    clearSuccess: () => setSuccess(null),
    clearMessages: () => {
      setError(null);
      setSuccess(null);
    },
    createItem: (input) => {
      if (!uid) {
        return Promise.reject(new Error("You need to be signed in to change inventory."));
      }
      return run(() => createInventoryItem(uid, input), "Item added successfully.");
    },
    updateItem: (itemId, input) => {
      if (!uid) {
        return Promise.reject(new Error("You need to be signed in to change inventory."));
      }
      return run(
        () => updateInventoryItem(uid, itemId, input),
        "Item updated successfully.",
        itemId,
      );
    },
    updateQuantity: (itemId, quantity) => {
      if (!uid) {
        return Promise.reject(new Error("You need to be signed in to change inventory."));
      }
      if (quantity < 0) {
        return Promise.reject(new Error("Quantity cannot be negative."));
      }
      return run(
        () => updateInventoryQuantity(uid, itemId, quantity),
        "Quantity updated.",
        itemId,
      );
    },
    updateStatus: (itemId, status, currentQuantity) => {
      if (!uid) {
        return Promise.reject(new Error("You need to be signed in to change inventory."));
      }
      return run(
        () => updateInventoryStatus(uid, itemId, status, currentQuantity),
        "Status updated.",
        itemId,
      );
    },
    removeItem: (itemId) => {
      if (!uid) {
        return Promise.reject(new Error("You need to be signed in to change inventory."));
      }
      return run(
        () => deleteInventoryItem(uid, itemId),
        "Item deleted successfully.",
        itemId,
      );
    },
  };
}
