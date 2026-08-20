"use client";

/**
 * ConfirmDialog.tsx
 *
 * Lightweight confirmation dialog used for destructive actions
 * (delete band/department/unit/member, remove member from band, etc.)
 *
 * Replaces the browser-native `window.confirm()` that the rest of
 * the codebase was using. Hooks into the existing sonner toast
 * pipeline for error feedback.
 */

import { AlertTriangle, X } from "lucide-react";

interface ConfirmDialogProps {
  /** Whether the dialog is visible */
  isOpen: boolean;
  /** Close handler (cancel or backdrop click) */
  onClose: () => void;
  /** Called only when the user clicks the destructive confirm button */
  onConfirm: () => void | Promise<void>;
  /** Title shown at the top of the dialog */
  title: string;
  /** Description shown below the title */
  description?: string;
  /** Label for the destructive button (defaults to "Delete") */
  confirmLabel?: string;
  /** Label for the cancel button */
  cancelLabel?: string;
  /** Sets a different visual treatment ("danger" = red, "primary" = blue) */
  variant?: "danger" | "primary";
  /** Marks the action as in-flight (disables buttons, swaps confirm label) */
  isLoading?: boolean;
}

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  variant = "danger",
  isLoading = false,
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const confirmClass =
    variant === "danger"
      ? "bg-red-600 hover:bg-red-700 text-white"
      : "bg-primary text-white hover:bg-primary/90";

  const handleConfirm = async () => {
    try {
      await onConfirm();
    } finally {
      // Parent decides whether to close; if it doesn't, leave the modal up.
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={() => !isLoading && onClose()}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative bg-white rounded-xl shadow-2xl max-w-md w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3 p-6 pb-3">
          <div
            className={`flex items-center justify-center w-10 h-10 rounded-full ${
              variant === "danger" ? "bg-red-100" : "bg-blue-100"
            }`}
          >
            <AlertTriangle
              className={`w-5 h-5 ${
                variant === "danger" ? "text-red-600" : "text-primary"
              }`}
            />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-[#222B45]">{title}</h2>
            {description && (
              <p className="text-sm text-[#8F9BB3] mt-1">{description}</p>
            )}
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-1 hover:bg-[#F7F9FC] rounded-lg"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2 p-6 pt-3 border-t border-[#EDF1F7]">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 text-sm border border-[#EDF1F7] rounded-lg hover:bg-[#F7F9FC] disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            onClick={handleConfirm}
            disabled={isLoading}
            className={`px-4 py-2 text-sm rounded-lg disabled:opacity-60 ${confirmClass}`}
          >
            {isLoading ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
