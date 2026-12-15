import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
  type DocumentReference,
  type FirestoreError,
  type Timestamp,
  type WriteBatch,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import {
  normalizeInventoryFields,
  parseStoredStatus,
  statusFromQuantity,
  type InventoryItem,
  type InventoryItemInput,
  type ItemStatus,
  type QuantityReading,
} from "@/types/inventory";

export type { InventoryItem, InventoryItemInput, ItemStatus, QuantityReading };

/** Max readings loaded per item for the graph (newest kept). */
const HISTORY_LIMIT = 500;
/** Firestore batches are capped at 500 operations. */
const BATCH_CHUNK = 400;

/** users/{userId}/inventory/{itemId} */
function inventoryCollection(uid: string) {
  return collection(getFirebaseDb(), "users", uid, "inventory");
}

function inventoryDoc(uid: string, itemId: string) {
  return doc(getFirebaseDb(), "users", uid, "inventory", itemId);
}

/** users/{userId}/inventory/{itemId}/history/{readingId} */
function historyCollection(uid: string, itemId: string) {
  return collection(getFirebaseDb(), "users", uid, "inventory", itemId, "history");
}

function toIso(value: unknown) {
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    return (value as Timestamp).toDate().toISOString();
  }

  return null;
}

function mapItem(id: string, data: Record<string, unknown>): InventoryItem {
  const quantity = typeof data.quantity === "number" ? Math.max(0, data.quantity) : 0;

  return {
    id,
    name: typeof data.name === "string" ? data.name : "",
    quantity,
    category: typeof data.category === "string" ? data.category : "",
    status: parseStoredStatus(data.status, quantity),
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

/**
 * Realtime listener for the authenticated user's inventory, newest first.
 * Returns the unsubscribe function.
 */
export function subscribeInventoryItems(
  uid: string,
  onChange: (items: InventoryItem[]) => void,
  onError: (error: FirestoreError) => void,
): () => void {
  const itemsQuery = query(inventoryCollection(uid), orderBy("createdAt", "desc"));

  return onSnapshot(
    itemsQuery,
    (snapshot) => {
      onChange(
        snapshot.docs.map((entry) =>
          // "estimate" gives a local time for writes not yet acknowledged by the server.
          mapItem(entry.id, entry.data({ serverTimestamps: "estimate" })),
        ),
      );
    },
    onError,
  );
}

/**
 * Realtime listener for one item's quantity history, oldest first.
 * Keeps the newest HISTORY_LIMIT readings.
 */
export function subscribeItemHistory(
  uid: string,
  itemId: string,
  onChange: (readings: QuantityReading[]) => void,
  onError: (error: FirestoreError) => void,
): () => void {
  const historyQuery = query(
    historyCollection(uid, itemId),
    orderBy("recordedAt", "desc"),
    limit(HISTORY_LIMIT),
  );

  return onSnapshot(
    historyQuery,
    (snapshot) => {
      const readings = snapshot.docs
        .map((entry) => {
          const data = entry.data({ serverTimestamps: "estimate" });
          return {
            id: entry.id,
            quantity: typeof data.quantity === "number" ? Math.max(0, data.quantity) : 0,
            recordedAt: toIso(data.recordedAt),
          };
        })
        .reverse();
      onChange(readings);
    },
    onError,
  );
}

/** Records a quantity reading in the same batch as the item write, so both or neither land. */
function addReading(batch: WriteBatch, uid: string, itemId: string, quantity: number) {
  const readingRef = doc(historyCollection(uid, itemId));
  batch.set(readingRef, {
    quantity,
    recordedAt: serverTimestamp(),
  });
}

/** Create an inventory item under users/{uid}/inventory (plus its first reading). */
export async function createInventoryItem(
  uid: string,
  input: InventoryItemInput,
): Promise<void> {
  const payload = normalizeInventoryFields(input);
  const itemRef: DocumentReference = doc(inventoryCollection(uid));
  const batch = writeBatch(getFirebaseDb());

  batch.set(itemRef, {
    name: payload.name,
    quantity: payload.quantity,
    category: payload.category,
    status: payload.status,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  addReading(batch, uid, itemRef.id, payload.quantity);

  await batch.commit();
}

/** Replace editable fields on an inventory item. Keeps original createdAt. */
export async function updateInventoryItem(
  uid: string,
  itemId: string,
  input: InventoryItemInput,
): Promise<void> {
  const payload = normalizeInventoryFields(input);
  const batch = writeBatch(getFirebaseDb());

  batch.update(inventoryDoc(uid, itemId), {
    name: payload.name,
    quantity: payload.quantity,
    category: payload.category,
    status: payload.status,
    updatedAt: serverTimestamp(),
  });
  addReading(batch, uid, itemId, payload.quantity);

  await batch.commit();
}

/** Update quantity only. Negative values are clamped to 0. Status follows quantity. */
export async function updateInventoryQuantity(
  uid: string,
  itemId: string,
  quantity: number,
): Promise<void> {
  const nextQuantity = Math.max(0, Math.trunc(quantity));
  const batch = writeBatch(getFirebaseDb());

  batch.update(inventoryDoc(uid, itemId), {
    quantity: nextQuantity,
    status: statusFromQuantity(nextQuantity),
    updatedAt: serverTimestamp(),
  });
  addReading(batch, uid, itemId, nextQuantity);

  await batch.commit();
}

/**
 * Update status.
 * - Out of Stock => quantity becomes 0
 * - In Stock => quantity becomes at least 1
 */
export async function updateInventoryStatus(
  uid: string,
  itemId: string,
  status: ItemStatus,
  currentQuantity: number,
): Promise<void> {
  const nextQuantity =
    status === "Out of Stock" ? 0 : Math.max(1, Math.trunc(currentQuantity));
  const batch = writeBatch(getFirebaseDb());

  batch.update(inventoryDoc(uid, itemId), {
    quantity: nextQuantity,
    status: statusFromQuantity(nextQuantity),
    updatedAt: serverTimestamp(),
  });
  addReading(batch, uid, itemId, nextQuantity);

  await batch.commit();
}

/** Deletes the item and its history subcollection (client-side cascade, chunked). */
export async function deleteInventoryItem(uid: string, itemId: string): Promise<void> {
  const db = getFirebaseDb();
  const historySnapshot = await getDocs(historyCollection(uid, itemId));
  const refs = historySnapshot.docs.map((entry) => entry.ref);

  for (let start = 0; start < refs.length; start += BATCH_CHUNK) {
    const batch = writeBatch(db);
    refs.slice(start, start + BATCH_CHUNK).forEach((ref) => batch.delete(ref));
    await batch.commit();
  }

  await deleteDoc(inventoryDoc(uid, itemId));
}
