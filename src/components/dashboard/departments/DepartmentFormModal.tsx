"use client";

/**
 * DepartmentFormModal.tsx
 *
 * Single form for both creating and editing a department.
 *
 * Special notes:
 * - In CREATE mode the new department has no members yet, so the head-of-
 *   department dropdown pulls from the live /members endpoint (any
 *   existing member can be appointed on creation).
 * - In EDIT mode the existing head is shown and the user can either keep
 *   it or replace it with someone else from the same list.
 */

import { useEffect, useState } from "react";
import { X, Briefcase, Loader2 } from "lucide-react";
import type {
  CreateDepartmentDto,
  UpdateDepartmentDto,
  DepartmentCategory,
  DepartmentDetailResponseDto,
  DepartmentStatus,
} from "@/types/departments-api.types";
import { useDepartments, DEPARTMENT_CATEGORIES } from "@/hooks/useDepartments";
import { MemberService } from "@/services/members.service";
import { useQuery } from "@tanstack/react-query";
import type { ApiMember } from "@/types/member-api.types";

interface DepartmentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Null = create mode */
  department: DepartmentDetailResponseDto | null;
}

interface FormState {
  name: string;
  category: DepartmentCategory;
  description: string;
  headOfDepartmentId: string;
  meetingDay: string;
  meetingTime: string;
  foundedDate: string;
  maxUnits: number;
  status: DepartmentStatus;
}

const EMPTY_FORM: FormState = {
  name: "",
  category: "Ministry",
  description: "",
  headOfDepartmentId: "",
  meetingDay: "",
  meetingTime: "",
  foundedDate: "",
  maxUnits: 0,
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

export default function DepartmentFormModal({
  isOpen,
  onClose,
  department,
}: DepartmentFormModalProps) {
  const isEdit = !!department;
  const { createDepartment, isCreating, updateDepartment, isUpdating } =
    useDepartments();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});

  /**
   * Pull a small pool of members for the head-of-department picker.
   * The exact member doesn't need to belong to a yet-non-existent
   * department, since the DTO accepts an arbitrary member ID.
   */
  const allMembers = useQuery<ApiMember[]>({
    queryKey: ["members", "for-dept-head-picker"],
    queryFn: async () => {
      const res = await MemberService.getMembers({ limit: 500 });
      return (res ?? []) as unknown as ApiMember[];
    },
    enabled: isOpen,
    staleTime: 5 * 60_000,
  });

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (department) {
      // The detail DTO returns the head by name only. We can't recover
      // the head's ID from the overview payload, so leave blank unless
      // a manual override is supplied.
      setForm({
        name: department.name ?? "",
        category: department.category ?? "Ministry",
        description: department.description ?? "",
        headOfDepartmentId: "",
        meetingDay: department.meetingDay ?? "",
        meetingTime: department.meetingTime ?? "",
        foundedDate: department.foundedDate?.slice(0, 10) ?? "",
        maxUnits: department.maxUnits ?? 0,
        status: (department.status as DepartmentStatus) ?? "active",
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [isOpen, department]);

  if (!isOpen) return null;

  const submitLabel = isEdit
    ? isUpdating
      ? "Saving..."
      : "Save Changes"
    : isCreating
      ? "Creating..."
      : "Create Department";

  const handleSubmit = async () => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.description.trim()) newErrors.description = "Description is required";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const payload: CreateDepartmentDto | UpdateDepartmentDto = {
      name: form.name,
      category: form.category,
      description: form.description,
      headOfDepartmentId: form.headOfDepartmentId || undefined,
      meetingDay: form.meetingDay || undefined,
      meetingTime: form.meetingTime || undefined,
      foundedDate: form.foundedDate || undefined,
      status: form.status,
      maxUnits: form.maxUnits > 0 ? form.maxUnits : undefined,
    };

    try {
      if (isEdit && department) {
        await updateDepartment({ id: department.id, payload });
      } else {
        await createDepartment(payload as CreateDepartmentDto);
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
              <Briefcase className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#222B45]">
                {isEdit ? "Edit Department" : "Create Department"}
              </h2>
              <p className="text-sm text-[#8F9BB3] mt-0.5">
                {isEdit
                  ? "Update department details"
                  : "Add a new department"}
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
              placeholder="e.g., Youth Department"
            />
            {errors.name && (
              <p className="text-xs text-red-600 mt-1">{errors.name}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-[#222B45] mb-2">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value as DepartmentCategory,
                  })
                }
                className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              >
                {DEPARTMENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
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
                    status: e.target.value as DepartmentStatus,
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
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg resize-none"
            />
            {errors.description && (
              <p className="text-xs text-red-600 mt-1">{errors.description}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#222B45] mb-2">
              Head of Department (member)
            </label>
            <select
              value={form.headOfDepartmentId}
              onChange={(e) =>
                setForm({ ...form, headOfDepartmentId: e.target.value })
              }
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              disabled={allMembers.isLoading}
            >
              <option value="">
                {allMembers.isLoading
                  ? "Loading members..."
                  : "— None —"}
              </option>
              {(allMembers.data ?? []).map((m) => {
                const name =
                  [m.firstName, m.middleName, m.surname]
                    .filter(Boolean)
                    .join(" ") || m.memberCode || m.id;
                return (
                  <option key={m.id} value={m.id}>
                    {name} {m.memberCode ? `(${m.memberCode})` : ""}
                  </option>
                );
              })}
            </select>
            <p className="text-xs text-[#8F9BB3] mt-1">
              Pick a member whose UUID will be saved as the department head.
            </p>
          </div>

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
                Max Units
              </label>
              <input
                type="number"
                min={0}
                value={form.maxUnits}
                onChange={(e) =>
                  setForm({
                    ...form,
                    maxUnits: Number(e.target.value) || 0,
                  })
                }
                className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-[#222B45] mb-2">
                Meeting Day
              </label>
              <select
                value={form.meetingDay}
                onChange={(e) =>
                  setForm({ ...form, meetingDay: e.target.value })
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
                value={form.meetingTime}
                onChange={(e) =>
                  setForm({ ...form, meetingTime: e.target.value })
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
