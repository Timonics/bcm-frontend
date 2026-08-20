"use client";

/**
 * EditBatchModal.tsx
 *
 * Edit an existing class batch. Uses the live PATCH
 * `/classes/{type}/batches/{id}` endpoint with the proper
 * UpdateClassBatchDto.
 *
 * The previous version hard-coded `apiPath="/baptism/batches"` and sent
 * the wrong payload shape; both have been fixed.
 *
 * Note: ClassBatchDetailDto (the detail response) does NOT include
 * `maxCapacity`, so this form only edits description, start and end
 * dates. maxCapacity is only available in the overview DTO and via
 * the POST /classes/{type}/batches endpoint.
 */

import { useEffect, useState } from "react";
import { X, SquarePen, Loader2 } from "lucide-react";
import type {
  ClassBatchDetailDto,
  ClassType,
  UpdateClassBatchDto,
} from "@/types/classes-api.types";
import { ClassesService } from "@/services/classes.service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/lib/query-keys";

interface EditBatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  classType: ClassType;
  batchId: string;
  initialData: ClassBatchDetailDto;
}

export function EditBatchModal({
  isOpen,
  onClose,
  classType,
  batchId,
  initialData,
}: EditBatchModalProps) {
  const queryClient = useQueryClient();
  const [description, setDescription] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  useEffect(() => {
    if (!isOpen) return;
    setDescription(initialData.description ?? "");
    setStartDate(initialData.startDate?.slice(0, 10) ?? "");
    setEndDate(initialData.endDate?.slice(0, 10) ?? "");
  }, [isOpen, initialData]);

  const mutation = useMutation({
    mutationFn: () => {
      const payload: UpdateClassBatchDto = {
        description: description || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      };
      return ClassesService.updateBatch(classType, batchId, payload);
    },
    onSuccess: () => {
      toast.success("Batch updated");
      queryClient.invalidateQueries({
        queryKey: queryKeys.classes.detail(classType, batchId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.classes.list(classType, {}),
      });
      onClose();
    },
    onError: (e: any) => toast.error(e?.message || "Failed to update batch"),
  });

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={() => !mutation.isPending && onClose()}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative bg-white rounded-xl shadow-2xl max-w-xl w-full max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-[#EDF1F7]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <SquarePen className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#222B45]">
                Edit Batch
              </h2>
              <p className="text-sm text-[#8F9BB3] mt-0.5">
                Update {initialData.batchCode}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={mutation.isPending}
            className="p-2 hover:bg-[#F7F9FC] rounded-lg disabled:opacity-60"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#222B45] mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-[#222B45] mb-2">
                Start date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#222B45] mb-2">
                End date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 p-6 border-t border-[#EDF1F7]">
          <button
            onClick={onClose}
            disabled={mutation.isPending}
            className="px-4 py-2 text-sm border border-[#EDF1F7] rounded-lg hover:bg-[#F7F9FC] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-60 inline-flex items-center gap-2"
          >
            {mutation.isPending && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            {mutation.isPending ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
