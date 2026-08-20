"use client";

/**
 * BandFormModal.tsx
 *
 * Single form used for both creating and editing a band.
 * Mode is inferred from whether `band` is null:
 *  - band == null → CREATE → POST /bands
 *  - band != null → EDIT   → PATCH /bands/{id}
 */

import { useEffect, useState } from "react";
import { X, Music, Loader2 } from "lucide-react";
import type {
  BandDetailResponseDto,
  BandType,
  CreateBandDto,
  UpdateBandDto,
} from "@/types/bands-api.types";
import { useBands } from "@/hooks/useBands";

interface BandFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  /**
   * The band to edit. Pass `null` for create mode.
   */
  band: BandDetailResponseDto | null;
}

const BAND_TYPES: { value: BandType; label: string }[] = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "mixed", label: "Mixed" },
];

const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

interface FormState {
  name: string;
  code: string;
  bandType: BandType;
  description: string;
  hasAgeBracket: boolean;
  minAge: number;
  maxAge: number;
  foundedDate: string;
  meetingScheduleDay: string;
  meetingScheduleTime: string;
  status: string;
}

const EMPTY_FORM: FormState = {
  name: "",
  code: "",
  bandType: "male",
  description: "",
  hasAgeBracket: false,
  minAge: 0,
  maxAge: 0,
  foundedDate: "",
  meetingScheduleDay: "",
  meetingScheduleTime: "",
  status: "active",
};

export default function BandFormModal({
  isOpen,
  onClose,
  band,
}: BandFormModalProps) {
  const isEdit = !!band;
  const { createBand, isCreating, updateBand, isUpdating } = useBands();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (band) {
      setForm({
        name: band.name ?? "",
        code: band.code ?? "",
        bandType: band.bandType ?? "male",
        description: band.description ?? "",
        hasAgeBracket: band.hasAgeBracket ?? false,
        minAge: band.minAge ?? 0,
        maxAge: band.maxAge ?? 0,
        foundedDate: band.foundedDate?.slice(0, 10) ?? "",
        meetingScheduleDay: band.meetingScheduleDay ?? "",
        meetingScheduleTime: band.meetingScheduleTime ?? "",
        status: band.status ?? "active",
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [isOpen, band]);

  if (!isOpen) return null;

  const submitLabel = isEdit
    ? isUpdating
      ? "Saving..."
      : "Save Changes"
    : isCreating
      ? "Creating..."
      : "Create Band";

  const handleSubmit = async () => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (form.hasAgeBracket) {
      if (form.minAge < 0 || form.minAge > 120) newErrors.minAge = "Invalid age";
      if (form.maxAge < form.minAge)
        newErrors.maxAge = "Max must be ≥ min";
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const payload: CreateBandDto | UpdateBandDto = {
      name: form.name,
      code: form.code || undefined,
      bandType: form.bandType,
      description: form.description || undefined,
      hasAgeBracket: form.hasAgeBracket,
      minAge: form.hasAgeBracket ? form.minAge : undefined,
      maxAge: form.hasAgeBracket ? form.maxAge : undefined,
      foundedDate: form.foundedDate || undefined,
      meetingScheduleDay: form.meetingScheduleDay || undefined,
      meetingScheduleTime: form.meetingScheduleTime || undefined,
    };

    try {
      if (isEdit && band) {
        await updateBand({ id: band.id, payload });
      } else {
        await createBand(payload as CreateBandDto);
      }
      onClose();
    } catch {
      // toast handled in hook
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={() =>
        (isCreating || isUpdating) ? undefined : onClose()
      }
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-[#EDF1F7]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Music className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#222B45]">
                {isEdit ? "Edit Band" : "Create Band"}
              </h2>
              <p className="text-sm text-[#8F9BB3] mt-0.5">
                {isEdit
                  ? "Update band information"
                  : "Add a new band to the church"}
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
              placeholder="e.g., Youth Band"
            />
            {errors.name && (
              <p className="text-xs text-red-600 mt-1">{errors.name}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#222B45] mb-2">
              Code
            </label>
            <input
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              placeholder="e.g., YB"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#222B45] mb-2">
              Band Type <span className="text-red-500">*</span>
            </label>
            <select
              value={form.bandType}
              onChange={(e) =>
                setForm({ ...form, bandType: e.target.value as BandType })
              }
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
            >
              {BAND_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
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

          <div className="flex items-center gap-2">
            <input
              id="ageBracket"
              type="checkbox"
              checked={form.hasAgeBracket}
              onChange={(e) =>
                setForm({ ...form, hasAgeBracket: e.target.checked })
              }
              className="rounded"
            />
            <label htmlFor="ageBracket" className="text-sm text-[#222B45]">
              Has age bracket
            </label>
          </div>

          {form.hasAgeBracket && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-[#222B45] mb-2">
                  Min Age
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.minAge}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      minAge: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
                />
                {errors.minAge && (
                  <p className="text-xs text-red-600 mt-1">{errors.minAge}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#222B45] mb-2">
                  Max Age
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.maxAge}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      maxAge: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
                />
                {errors.maxAge && (
                  <p className="text-xs text-red-600 mt-1">{errors.maxAge}</p>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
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
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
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
