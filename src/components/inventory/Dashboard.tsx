"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { LowStockAlert } from "@/components/dashboard/LowStockAlert";
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner";
import { StatCard } from "@/components/dashboard/StatCard";
import { InventoryGraphSection } from "@/components/graph/InventoryGraphSection";
import { DeleteConfirmDialog } from "@/components/inventory/DeleteConfirmDialog";
import { InventoryTable } from "@/components/inventory/InventoryTable";
import { InventoryToolbar } from "@/components/inventory/InventoryToolbar";
import { ItemForm } from "@/components/inventory/ItemForm";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { Sidebar } from "@/components/layout/Sidebar";
import { useAuth } from "@/components/providers/AuthProvider";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Spinner } from "@/components/ui/Spinner";
import { useInventory } from "@/hooks/useInventory";
import { useInventoryHistories } from "@/hooks/useInventoryHistories";
import { toErrorMessage } from "@/lib/errors";
import {
  GRAPH_ALERT_THRESHOLD,
  isLowStock,
  LOW_STOCK_THRESHOLD,
  type InventoryItem,
  type InventoryItemInput,
  type ItemStatus,
} from "@/types/inventory";

export function DashboardScreen() {
  return (
    <AuthGuard>
      <Dashboard />
    </AuthGuard>
  );
}

function Dashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const {
    items,
    loading,
    mutating,
    pendingId,
    error,
    success,
    clearMessages,
    createItem,
    updateItem,
    updateQuantity,
    updateStatus,
    removeItem,
  } = useInventory(user?.uid);

  const itemIds = useMemo(() => items.map((item) => item.id), [items]);
  const { histories, error: historyError } = useInventoryHistories(user?.uid, itemIds);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [creatingOpen, setCreatingOpen] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [deleting, setDeleting] = useState<InventoryItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const categories = useMemo(
    () =>
      Array.from(
        new Set(items.map((item) => item.category).filter((category) => category.length > 0)),
      ).sort((a, b) => a.localeCompare(b)),
    [items],
  );

  const filteredItems = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return items.filter((item) => {
      const matchesQuery =
        needle.length === 0 || item.name.toLowerCase().includes(needle);

      const matchesCategory =
        categoryFilter === "all"
          ? true
          : categoryFilter === "__uncategorized"
            ? item.category.trim().length === 0
            : item.category === categoryFilter;

      return matchesQuery && matchesCategory;
    });
  }, [categoryFilter, items, query]);

  const lowStockItems = useMemo(() => items.filter((item) => isLowStock(item)), [items]);

  const graphAlertItems = useMemo(
    () => items.filter((item) => item.quantity <= GRAPH_ALERT_THRESHOLD),
    [items],
  );

  const summary = useMemo(() => {
    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
    return {
      totalItems: items.length,
      totalQuantity,
      inStock: items.filter((item) => item.status === "In Stock").length,
      outOfStock: items.filter((item) => item.status === "Out of Stock").length,
      lowStock: lowStockItems.length,
    };
  }, [items, lowStockItems.length]);

  async function handleCreate(input: InventoryItemInput) {
    setCreating(true);
    setActionError(null);
    try {
      await createItem(input);
      setCreatingOpen(false);
    } catch (createError) {
      setActionError(toErrorMessage(createError));
    } finally {
      setCreating(false);
    }
  }

  async function handleEdit(input: InventoryItemInput) {
    if (!editing) {
      return;
    }

    setActionError(null);
    try {
      await updateItem(editing.id, input);
      setEditing(null);
    } catch (editError) {
      setActionError(toErrorMessage(editError));
    }
  }

  async function handleQuantityChange(item: InventoryItem, quantity: number) {
    if (quantity < 0) {
      return;
    }

    setActionError(null);
    try {
      await updateQuantity(item.id, quantity);
    } catch (quantityError) {
      setActionError(toErrorMessage(quantityError));
    }
  }

  async function handleStatusChange(item: InventoryItem, status: ItemStatus) {
    setActionError(null);
    try {
      await updateStatus(item.id, status, item.quantity);
    } catch (statusError) {
      setActionError(toErrorMessage(statusError));
    }
  }

  async function handleDelete() {
    if (!deleting) {
      return;
    }

    setActionError(null);
    try {
      await removeItem(deleting.id);
      setDeleting(null);
    } catch (deleteError) {
      setActionError(toErrorMessage(deleteError));
      setDeleting(null);
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    setActionError(null);
    try {
      await logout();
      router.replace("/login");
    } catch (signOutError) {
      setActionError(toErrorMessage(signOutError));
    } finally {
      setSigningOut(false);
    }
  }

  const errorMessage = actionError ?? error;

  return (
    <div className="flex min-h-full flex-1 bg-background">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        email={user?.email}
        onLogout={() => void handleSignOut()}
        loggingOut={signingOut}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader
          title="Inventory Dashboard"
          subtitle="Track stock levels across your workspace"
          onMenuClick={() => setSidebarOpen(true)}
          actions={
            <Button
              variant="secondary"
              size="sm"
              className="hidden sm:inline-flex"
              onClick={() => void handleSignOut()}
              disabled={signingOut}
            >
              {signingOut ? "Signing out…" : "Logout"}
            </Button>
          }
        />

        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 sm:gap-6">
            <div className="sticky top-[4.25rem] z-20 space-y-3">
              {graphAlertItems.length > 0 ? (
                <Alert tone="error">
                  {`Stock alert: ${graphAlertItems.length} ${
                    graphAlertItems.length === 1 ? "item is" : "items are"
                  } at or below ${GRAPH_ALERT_THRESHOLD} units (${graphAlertItems
                    .slice(0, 3)
                    .map((item) => item.name)
                    .join(", ")}${graphAlertItems.length > 3 ? "…" : ""}).`}
                </Alert>
              ) : null}

              {errorMessage ? (
                <Alert
                  tone="error"
                  onDismiss={() => {
                    setActionError(null);
                    clearMessages();
                  }}
                >
                  {errorMessage}
                </Alert>
              ) : null}

              {success ? (
                <Alert tone="success" onDismiss={clearMessages}>
                  {success}
                </Alert>
              ) : null}
            </div>

            <WelcomeBanner email={user?.email} itemCount={summary.totalItems} />

            <LowStockAlert
              count={summary.lowStock}
              sampleNames={lowStockItems.map((item) => item.name)}
            />

            <section
              id="overview"
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5"
            >
              <StatCard
                label="Total inventory items"
                value={summary.totalItems}
                hint="All items in your account"
              />
              <StatCard
                label="Total quantity"
                value={summary.totalQuantity}
                hint="Sum of all item quantities"
              />
              <StatCard
                label="In Stock items"
                value={summary.inStock}
                hint="Available for use"
              />
              <StatCard
                label="Out of Stock items"
                value={summary.outOfStock}
                hint="Needs replenishment"
              />
              <StatCard
                label={`Low stock (≤ ${LOW_STOCK_THRESHOLD})`}
                value={summary.lowStock}
                hint="In stock with quantity 1–5"
              />
            </section>

            <section
              id="inventory"
              className="rounded-2xl border border-line bg-card p-4 shadow-sm sm:p-6"
            >
              <div className="mb-5">
                <h2 className="text-base font-semibold tracking-tight">Inventory table</h2>
                <p className="mt-1 text-sm text-muted">
                  Search by name, filter by category, then edit or delete live Firestore records.
                </p>
              </div>

              <InventoryToolbar
                query={query}
                category={categoryFilter}
                categories={categories}
                resultCount={filteredItems.length}
                totalCount={items.length}
                onQueryChange={setQuery}
                onCategoryChange={setCategoryFilter}
                onClearFilters={() => {
                  setQuery("");
                  setCategoryFilter("all");
                }}
                onAddItem={() => setCreatingOpen(true)}
              />

              <div className="mt-5">
                {loading ? (
                  <Spinner label="Loading inventory" />
                ) : items.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-line bg-background px-4 py-12 text-center">
                    <p className="font-medium">No inventory yet</p>
                    <p className="mt-1 text-sm text-muted">
                      Click Add New Item to create your first Firestore record.
                    </p>
                    <Button className="mt-4" onClick={() => setCreatingOpen(true)}>
                      Add New Item
                    </Button>
                  </div>
                ) : (
                  <InventoryTable
                    items={filteredItems}
                    pendingId={pendingId}
                    onQuantityChange={(item, quantity) =>
                      void handleQuantityChange(item, quantity)
                    }
                    onStatusChange={(item, status) => void handleStatusChange(item, status)}
                    onEdit={setEditing}
                    onDelete={setDeleting}
                  />
                )}
              </div>
            </section>

            <InventoryGraphSection
              items={items}
              histories={histories}
              historyError={historyError}
              loading={loading}
            />
          </div>
        </main>
      </div>

      <Modal open={creatingOpen} title="Add New Item" onClose={() => setCreatingOpen(false)}>
        <ItemForm
          categories={categories}
          submitLabel="Add item"
          submitting={creating}
          onSubmit={handleCreate}
          onCancel={() => setCreatingOpen(false)}
        />
      </Modal>

      <Modal open={Boolean(editing)} title="Edit Item" onClose={() => setEditing(null)}>
        {editing ? (
          <ItemForm
            key={editing.id}
            initial={editing}
            categories={categories}
            submitLabel="Save changes"
            submitting={mutating && pendingId === editing.id}
            onSubmit={handleEdit}
            onCancel={() => setEditing(null)}
          />
        ) : null}
      </Modal>

      <DeleteConfirmDialog
        open={Boolean(deleting)}
        itemName={deleting?.name}
        deleting={Boolean(deleting && mutating && pendingId === deleting.id)}
        onCancel={() => setDeleting(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
