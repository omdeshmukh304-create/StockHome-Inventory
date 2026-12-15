"use client";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

type DeleteConfirmDialogProps = {
  open: boolean;
  itemName?: string;
  deleting?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function DeleteConfirmDialog({
  open,
  itemName,
  deleting = false,
  onCancel,
  onConfirm,
}: DeleteConfirmDialogProps) {
  return (
    <Modal open={open} title="Delete item?" onClose={onCancel}>
      <p className="text-sm leading-6 text-muted">
        Are you sure you want to delete{" "}
        <span className="font-medium text-foreground">{itemName ?? "this item"}</span>? This
        removes it from Firestore and cannot be undone.
      </p>
      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel} disabled={deleting}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={deleting}>
          {deleting ? "Deleting…" : "Delete item"}
        </Button>
      </div>
    </Modal>
  );
}
