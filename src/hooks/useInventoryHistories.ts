"use client";

import { useEffect, useState } from "react";
import { subscribeItemHistory } from "@/lib/firebase/inventory";
import { toErrorMessage } from "@/lib/errors";
import type { QuantityReading } from "@/types/inventory";

/**
 * Realtime quantity history for many items, keyed by item id.
 * One listener per item; listeners are re-attached only when the set of ids changes.
 */
export function useInventoryHistories(uid: string | undefined, itemIds: string[]) {
  const [histories, setHistories] = useState<Record<string, QuantityReading[]>>({});
  const [error, setError] = useState<string | null>(null);
  const idsKey = itemIds.join("|");

  useEffect(() => {
    if (!uid || idsKey.length === 0) {
      return;
    }

    const unsubscribers = idsKey.split("|").map((itemId) =>
      subscribeItemHistory(
        uid,
        itemId,
        (readings) => {
          setHistories((previous) => ({ ...previous, [itemId]: readings }));
          setError(null);
        },
        (listenError) => setError(toErrorMessage(listenError)),
      ),
    );

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [uid, idsKey]);

  return { histories, error };
}
