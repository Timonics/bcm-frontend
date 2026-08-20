"use client";

/**
 * CreateBatchModal.tsx
 *
 * Create a new class batch. Pre-Youth can only take JAN/AUG/ANNUAL
 * intake; Baptismal and ETS use JAN/AUG (biannual per the swagger).
 */

import { useEffect, useState } from "react";
import { X, GraduationCap, Loader2 } from "lucide-react";
import type {
  ClassType,
  CreateClassBatchDto,
} from "@/types/classes-api.types";
import { useClassBatches } from "@/hooks/useClasses";

interface CreateBatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  classType: ClassType;
}

const INTAKE_OPTIONS_BY_TYPE: Record<ClassType, string[]> = {
  PREYOUTH: ["ANNUAL", "JAN", "AUG"],
  BAPTISMAL: ["JAN", "AUG"],
  ETS: ["JAN", "AUG"],
};

export default function CreateBatchModal({
  isOpen,
  onClose,
  classType,
}: CreateBatchModalProps) {
  const { createBatch, isCreating } = useClassBatches(classType);
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [intake, setIntake] = useState<string>("JAN");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [maxCapacity, setMaxCapacity] = useState<number>(50);
  const [description, setDescription] = useState<string>("");

  useEffect(() => {
    if (!isOpen) return;
    setYear(new Date().getFullYear());
    setIntake("JAN");
    setStartDate("");
    setEndDate("");
    setMaxCapacity(50);
    setDescription("");
  }, [isOpen, classType]);

  useEffect(() => {
    if (!isOpen) return;
    setIntake(INTAKE_OPTIONS_BY_TYPE[classType][0]);
  }, [isOpen, classType]);

  if (!isOpen) return null;

  const intakeOptions = INTAKE_OPTIONS_BY_TYPE[classType];

  const handleSubmit = async () => {
    const payload: CreateClassBatchDto = {
      year,
      intake: intake as any,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      maxCapacity: maxCapacity > 0 ? maxCapacity : undefined,
      description: description || undefined,
    };
    try {
      await createBatch(payload);
      onClose();
    } catch {
      /* toast */
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={() => !isCreating && onClose()}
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
              <GraduationCap className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#222B45]">
                Create Batch
              </h2>
              <p className="text-sm text-[#8F9BB3] mt-0.5">
                Open a new {classType} intake
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isCreating}
            className="p-2 hover:bg-[#F7F9FC] rounded-lg disabled:opacity-60"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-[#222B45] mb-2">
                Year <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={2020}
                max={2050}
                value={year}
                onChange={(e) => setYear(Number(e.target.value) || year)}
                className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#222B45] mb-2">
                Intake <span className="text-red-500">*</span>
              </label>
              <select
                value={intake}
                onChange={(e) => setIntake(e.target.value)}
                className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              >
                {intakeOptions.map((i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </select>
            </div>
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

          <div>
            <label className="block text-sm font-medium text-[#222B45] mb-2">
              Max capacity
            </label>
            <input
              type="number"
              min={0}
              value={maxCapacity}
              onChange={(e) =>
                setMaxCapacity(Number(e.target.value) || 0)
              }
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#222B45] mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg resize-none"
              placeholder="Optional batch notes"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 p-6 border-t border-[#EDF1F7]">
          <button
            onClick={onClose}
            disabled={isCreating}
            className="px-4 py-2 text-sm border border-[#EDF1F7] rounded-lg hover:bg-[#F7F9FC] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isCreating}
            className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-60 inline-flex items-center gap-2"
          >
            {isCreating && <Loader2 className="w-4 h-4 animate-spin" />}
            {isCreating ? "Creating..." : "Create Batch"}
          </button>
        </div>
      </div>
    </div>
  );
}
