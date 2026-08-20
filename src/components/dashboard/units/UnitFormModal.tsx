"use client";

/**
 * UnitFormModal.tsx
 *
 * Single form for both creating and editing a unit.
 */

import { useEffect, useState } from "react";
import { X, Grid3x3, Loader2 } from "lucide-react";
import type {
  UnitDetailResponseDto,
  UnitStatus,
  CreateUnitDto,
  UpdateUnitDto,
} from "@/types/units-api.types";
import { useUnits } from "@/hooks/useUnits";

interface UnitFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  unit: UnitDetailResponseDto | null;
}

interface FormState {
  name: string;
  code: string;
  description: string;
  foundedDate: string;
  meetingScheduleDay: string;
  meetingScheduleTime: string;
  status: UnitStatus;
}

const EMPTY_FORM: FormState = {
  name: "",
  code: "",
  description: "",
  foundedDate: "",
  meetingScheduleDay: "",
  meetingScheduleTime: "",
  status: "active",
};

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export default function UnitFormModal({
  isOpen,
  onClose,
  unit,
}: UnitFormModalProps) {
  const isEdit = !!unit;
  const { createUnit, isCreating, updateUnit, isUpdating } = useUnits();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (unit) {
      setForm({
        name: unit.name ?? "",
        code: unit.code ?? "",
        description: unit.description ?? "",
        foundedDate: unit.foundedDate?.slice(0, 10) ?? "",
        meetingScheduleDay: unit.meetingScheduleDay ?? "",
        meetingScheduleTime: unit.meetingScheduleTime ?? "",
        status: (unit.status as UnitStatus) ?? "active",
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [isOpen, unit]);

  if (!isOpen) return null;

  const submitLabel = isEdit
    ? isUpdating
      ? "Saving..."
      : "Save Changes"
    : isCreating
      ? "Creating..."
      : "Create Unit";

  const handleSubmit = async () => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const payload: CreateUnitDto | UpdateUnitDto = {
      name: form.name,
      code: form.code || undefined,
      description: form.description || undefined,
      foundedDate: form.foundedDate || undefined,
      meetingScheduleDay: form.meetingScheduleDay || undefined,
      meetingScheduleTime: form.meetingScheduleTime || undefined,
      status: form.status,
    };

    try {
      if (isEdit && unit) {
        await updateUnit({ id: unit.id, payload });
      } else {
        await createUnit(payload as CreateUnitDto);
      }
      onClose();
    } catch {
      /* toast handled in hook */
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={() =>
        isCreating || isUpdating ? undefined : onClose()
      }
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
              <Grid3x3 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#222B45]">
                {isEdit ? "Edit Unit" : "Create Unit"}
              </h2>
              <p className="text-sm text-[#8F9BB3] mt-0.5">
                {isEdit ? "Update unit details" : "Add a new unit"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isCreating || isUpdating}
            className="p-2 hover:bg-[#F7F9FC] rounded-lg disabled:opacity-60"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#222B45] mb-2">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              placeholder="e.g., Teaching Unit"
            />
            {errors.name && (
              <p className="text-xs text-red-600 mt-1">{errors.name}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-[#222B45] mb-2">
                Code
              </label>
              <input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
                placeholder="e.g., TCH"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#222B45] mb-2">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as UnitStatus,
                  })
                }
                className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              >
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#222B45] mb-2">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              rows={3}
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#222B45] mb-2">
              Founded Date
            </label>
            <input
              type="date"
              value={form.foundedDate}
              onChange={(e) =>
                setForm({ ...form, foundedDate: e.target.value })
              }
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-[#222B45] mb-2">
                Meeting Day
              </label>
              <select
                value={form.meetingScheduleDay}
                onChange={(e) =>
                  setForm({ ...form, meetingScheduleDay: e.target.value })
                }
                className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              >
                <option value="">Select day</option>
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#222B45] mb-2">
                Meeting Time
              </label>
              <input
                type="time"
                value={form.meetingScheduleTime}
                onChange={(e) =>
                  setForm({ ...form, meetingScheduleTime: e.target.value })
                }
                className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 p-6 border-t border-[#EDF1F7]">
          <button
            onClick={onClose}
            disabled={isCreating || isUpdating}
            className="px-4 py-2 text-sm border border-[#EDF1F7] rounded-lg hover:bg-[#F7F9FC] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isCreating || isUpdating}
            className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-60 inline-flex items-center gap-2"
          >
            {(isCreating || isUpdating) && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
