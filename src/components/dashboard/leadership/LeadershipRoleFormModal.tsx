"use client";

/**
 * LeadershipRoleFormModal.tsx
 *
 * Create / edit a leadership role template (POST/PATCH /leadership/roles).
 */

import { useEffect, useState } from "react";
import { X, Crown, Loader2 } from "lucide-react";
import type {
  CreateLeadershipRoleDto,
  LeadershipCategory,
  LeadershipRoleResponseDto,
  LeadershipScopeType,
  UpdateLeadershipRoleDto,
} from "@/types/leadership-api.types";
import { useLeadership, LEADERSHIP_CATEGORIES } from "@/hooks/useLeadership";

interface LeadershipRoleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  role: LeadershipRoleResponseDto | null;
}

interface FormState {
  name: string;
  category: LeadershipCategory;
  scopeType: LeadershipScopeType;
  singleHolder: boolean;
  requiresTenure: boolean;
  defaultTenureMonths: number;
  allowMultiRolePerMember: boolean;
  description: string;
}

const EMPTY: FormState = {
  name: "",
  category: "SIC",
  scopeType: "global",
  singleHolder: false,
  requiresTenure: true,
  defaultTenureMonths: 24,
  allowMultiRolePerMember: false,
  description: "",
};

export default function LeadershipRoleFormModal({
  isOpen,
  onClose,
  role,
}: LeadershipRoleFormModalProps) {
  const isEdit = !!role;
  const { createRole, isCreatingRole, updateRole, isUpdatingRole } =
    useLeadership();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (role) {
      setForm({
        name: role.name ?? "",
        category: role.category ?? "SIC",
        scopeType: role.scopeType ?? "global",
        singleHolder: role.singleHolder ?? false,
        requiresTenure: role.requiresTenure ?? true,
        defaultTenureMonths: role.defaultTenureMonths ?? 24,
        allowMultiRolePerMember: role.allowMultiRolePerMember ?? false,
        description: role.description ?? "",
      });
    } else {
      setForm(EMPTY);
    }
  }, [isOpen, role]);

  if (!isOpen) return null;

  const submitLabel = isEdit
    ? isUpdatingRole
      ? "Saving..."
      : "Save Changes"
    : isCreatingRole
      ? "Creating..."
      : "Create Role";

  const handleSubmit = async () => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const payload: CreateLeadershipRoleDto | UpdateLeadershipRoleDto = {
      name: form.name,
      category: form.category,
      scopeType: form.scopeType,
      singleHolder: form.singleHolder,
      requiresTenure: form.requiresTenure,
      defaultTenureMonths: form.defaultTenureMonths,
      allowMultiRolePerMember: form.allowMultiRolePerMember,
    };

    try {
      if (isEdit && role) {
        await updateRole({ id: role.id, payload });
      } else {
        await createRole(payload as CreateLeadershipRoleDto);
      }
      onClose();
    } catch {
      /* toast */
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={() =>
        isCreatingRole || isUpdatingRole ? undefined : onClose()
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
              <Crown className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-[#222B45]">
                {isEdit ? "Edit Leadership Role" : "Create Leadership Role"}
              </h2>
              <p className="text-sm text-[#8F9BB3] mt-0.5">
                Defines a reusable role that members can be assigned.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isCreatingRole || isUpdatingRole}
            className="p-2 hover:bg-[#F7F9FC] rounded-lg disabled:opacity-60"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#222B45] mb-2">
              Role name <span className="text-red-500">*</span>
            </label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              placeholder="e.g., Band Leader, Head of Unit"
            />
            {errors.name && (
              <p className="text-xs text-red-600 mt-1">{errors.name}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-[#222B45] mb-2">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value as LeadershipCategory,
                  })
                }
                className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              >
                {LEADERSHIP_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#222B45] mb-2">
                Scope type
              </label>
              <select
                value={form.scopeType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    scopeType: e.target.value as LeadershipScopeType,
                  })
                }
                className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              >
                <option value="global">Global (one holder)</option>
                <option value="contextual">
                  Contextual (per scope)
                </option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex items-center gap-2 text-sm text-[#222B45]">
              <input
                type="checkbox"
                checked={form.singleHolder}
                onChange={(e) =>
                  setForm({ ...form, singleHolder: e.target.checked })
                }
              />
              Single holder
            </label>
            <label className="flex items-center gap-2 text-sm text-[#222B45]">
              <input
                type="checkbox"
                checked={form.requiresTenure}
                onChange={(e) =>
                  setForm({ ...form, requiresTenure: e.target.checked })
                }
              />
              Requires tenure
            </label>
            <label className="flex items-center gap-2 text-sm text-[#222B45]">
              <input
                type="checkbox"
                checked={form.allowMultiRolePerMember}
                onChange={(e) =>
                  setForm({
                    ...form,
                    allowMultiRolePerMember: e.target.checked,
                  })
                }
              />
              Allow multi-role per member
            </label>
            {form.requiresTenure && (
              <div>
                <label className="block text-sm font-medium text-[#222B45] mb-2">
                  Default tenure (months)
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={form.defaultTenureMonths}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      defaultTenureMonths: Number(e.target.value) || 24,
                    })
                  }
                  className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
                />
              </div>
            )}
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
        </div>

        <div className="flex items-center justify-end gap-2 p-6 border-t border-[#EDF1F7]">
          <button
            onClick={onClose}
            disabled={isCreatingRole || isUpdatingRole}
            className="px-4 py-2 text-sm border border-[#EDF1F7] rounded-lg hover:bg-[#F7F9FC] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isCreatingRole || isUpdatingRole}
            className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-60 inline-flex items-center gap-2"
          >
            {(isCreatingRole || isUpdatingRole) && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
