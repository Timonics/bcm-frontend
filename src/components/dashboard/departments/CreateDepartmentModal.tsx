"use client";

import { useState, useEffect } from "react";
import { X, Briefcase } from "lucide-react";
import { useDepartments, DEPARTMENT_CATEGORIES } from "@/hooks/useDepartments";
import type { DepartmentCategory } from "@/types/departments-api.types";

interface CreateDepartmentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DEFAULT_FORM = {
  name: "",
  category: "Ministry" as DepartmentCategory,
  description: "",
  meetingDay: "",
  meetingTime: "",
  foundedDate: "",
  maxUnits: 0,
};

export default function CreateDepartmentModal({ isOpen, onClose }: CreateDepartmentModalProps) {
  const { createDepartment, isCreating } = useDepartments();
  const [form, setForm] = useState(DEFAULT_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setForm(DEFAULT_FORM);
      setErrors({});
    }
  }, [isOpen]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.description.trim()) newErrors.description = "Description is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    await createDepartment({
      name: form.name,
      category: form.category,
      description: form.description,
      meetingDay: form.meetingDay || undefined,
      meetingTime: form.meetingTime || undefined,
      foundedDate: form.foundedDate || undefined,
      maxUnits: form.maxUnits > 0 ? form.maxUnits : undefined,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={() => !isCreating && onClose()}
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
              <h2 className="text-xl font-semibold text-[#222B45]">Create Department</h2>
              <p className="text-sm text-[#8F9BB3] mt-0.5">Add a new department</p>
            </div>
          </div>
          <button onClick={onClose} disabled={isCreating} className="p-2 hover:bg-[#F7F9FC] rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#222B45] mb-2">Name <span className="text-red-500">*</span></label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              placeholder="e.g., Youth Department"
            />
            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#222B45] mb-2">Category <span className="text-red-500">*</span></label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as DepartmentCategory })}
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
            >
              {DEPARTMENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#222B45] mb-2">Description <span className="text-red-500">*</span></label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg resize-none"
            />
            {errors.description && <p className="text-xs text-red-600 mt-1">{errors.description}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-[#222B45] mb-2">Founded Date</label>
              <input
                type="date"
                value={form.foundedDate}
                onChange={(e) => setForm({ ...form, foundedDate: e.target.value })}
                className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#222B45] mb-2">Meeting Day</label>
              <input
                value={form.meetingDay}
                onChange={(e) => setForm({ ...form, meetingDay: e.target.value })}
                placeholder="e.g., Monday"
                className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-[#222B45] mb-2">Meeting Time</label>
              <input
                value={form.meetingTime}
                onChange={(e) => setForm({ ...form, meetingTime: e.target.value })}
                placeholder="e.g., 6:00 PM"
                className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#222B45] mb-2">Max Units</label>
              <input
                type="number"
                min={0}
                value={form.maxUnits}
                onChange={(e) => setForm({ ...form, maxUnits: Number(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-[#EDF1F7] rounded-lg"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 p-6 border-t border-[#EDF1F7]">
          <button
            onClick={onClose}
            disabled={isCreating}
            className="px-4 py-2 text-sm border border-[#EDF1F7] rounded-lg hover:bg-[#F7F9FC]"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isCreating}
            className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-60"
          >
            {isCreating ? "Creating..." : "Create Department"}
          </button>
        </div>
      </div>
    </div>
  );
}
