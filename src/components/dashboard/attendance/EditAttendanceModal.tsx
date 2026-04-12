/**
 * EditAttendanceModal.tsx
 *
 * Modal for editing an existing attendance record.
 */

import React, { useState, useEffect } from "react";
import {
  X,
  ClipboardCheck,
  Calendar,
  FileText,
  Users,
  Music,
  Grid3x3,
  GraduationCap,
  Sparkles,
  CheckCircle,
  AlertCircle,
  Monitor,
  Save,
  Archive,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
// import Toast from "@/components/Toast";
import type {
  AttendanceRecord,
  AttendanceType,
  AttendanceMode,
  Band,
  Unit,
  ClassBatch,
} from "@/types/attendance.types";
import styles from "@/styles/attendanceModal.module.css";

const BANDS: Band[] = [
  { id: "b1", name: "Choir Band" },
  { id: "b2", name: "Youth Band" },
  { id: "b3", name: "Men's Band" },
  { id: "b4", name: "Women's Band" },
  { id: "b5", name: "Children's Band" },
];

const UNITS: Unit[] = [
  { id: "u1", name: "Worship Unit" },
  { id: "u2", name: "Media Unit" },
  { id: "u3", name: "Ushering Unit" },
  { id: "u4", name: "Protocol Unit" },
  { id: "u5", name: "Hospitality Unit" },
];

const CLASS_BATCHES: ClassBatch[] = [
  { id: "c1", name: "Pre-Youth Class 2026" },
  { id: "c2", name: "BAPTJAN2026" },
  { id: "c3", name: "BAPTAUG2026" },
  { id: "c4", name: "ETSJAN2026" },
  { id: "c5", name: "ETSAUG2026" },
];

const ATTENDANCE_TYPES: AttendanceType[] = [
  "General Service",
  "Band Meeting",
  "Unit Meeting",
  "Class Session",
  "Special Program",
];

interface EditAttendanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { id: string; data: Partial<AttendanceRecord> }) => void;
  onDelete?: (id: string) => void;
  record: AttendanceRecord | null;
}

export default function EditAttendanceModal({
  isOpen,
  onClose,
  onSave,
  onDelete,
  record,
}: EditAttendanceModalProps) {
  const [formData, setFormData] = useState({
    title: "",
    type: "" as AttendanceType | "",
    description: "",
    date: "",
    mode: "Physical" as AttendanceMode,
    bandId: "",
    unitId: "",
    classBatchId: "",
    totalAttendance: 0,
    adults: 0,
    youth: 0,
    children: 0,
    firstTimers: 0,
    status: "Pending" as "Verified" | "Pending" | "Draft",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false);

  useEffect(() => {
    if (isOpen && record) {
      setFormData({
        title: record.eventName,
        type: record.eventType as AttendanceType,
        description: record.notes || "",
        date: record.date,
        mode: record.mode || "Physical",
        bandId: record.bandId || "",
        unitId: record.unitId || "",
        classBatchId: record.classBatchId || "",
        totalAttendance: record.totalAttendance,
        adults: record.adults,
        youth: record.youth,
        children: record.children,
        firstTimers: record.firstTimers,
        status: record.status,
      });
      setErrors({});
    }
  }, [isOpen, record]);

  const shouldShowBandField = formData.type === "Band Meeting";
  const shouldShowUnitField = formData.type === "Unit Meeting";
  const shouldShowClassField = formData.type === "Class Session";

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = "Attendance title is required";
    }

    if (!formData.type) {
      newErrors.type = "Attendance type is required";
    }

    if (!formData.date) {
      newErrors.date = "Attendance date is required";
    }

    if (formData.type === "Band Meeting" && !formData.bandId) {
      newErrors.bandId = "Please select a band";
    }

    if (formData.type === "Unit Meeting" && !formData.unitId) {
      newErrors.unitId = "Please select a unit";
    }

    if (formData.type === "Class Session" && !formData.classBatchId) {
      newErrors.classBatchId = "Please select a class batch";
    }

    if (formData.totalAttendance < 0) {
      newErrors.totalAttendance = "Total attendance cannot be negative";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm() || !record) return;

    const selectedBand = BANDS.find((b) => b.id === formData.bandId);
    const selectedUnit = UNITS.find((u) => u.id === formData.unitId);
    const selectedClass = CLASS_BATCHES.find((c) => c.id === formData.classBatchId);

    const updatedData: Partial<AttendanceRecord> = {
      eventName: formData.title,
      eventType: formData.type as any,
      notes: formData.description || undefined,
      date: formData.date,
      mode: formData.mode,
      bandId: formData.bandId || undefined,
      bandName: selectedBand?.name,
      unitId: formData.unitId || undefined,
      unitName: selectedUnit?.name,
      classBatchId: formData.classBatchId || undefined,
      classBatchName: selectedClass?.name,
      totalAttendance: formData.totalAttendance,
      adults: formData.adults,
      youth: formData.youth,
      children: formData.children,
      firstTimers: formData.firstTimers,
      status: formData.status,
    };

    onSave({ id: record.id, data: updatedData });
    setShowSuccessToast(true);
    setTimeout(() => onClose(), 1500);
  };

  const handleDelete = () => {
    if (record && onDelete) {
      onDelete(record.id);
      setShowArchiveConfirm(false);
      setTimeout(() => onClose(), 1500);
    }
  };

  if (!isOpen || !record) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

        <div className="relative bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <ClipboardCheck className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-dark">Edit Attendance Record</h2>
                <p className="text-sm text-muted mt-0.5">
                  Update attendance details for {record.eventName}
                </p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-[#F7F9FC] rounded-lg">
              <X className="w-5 h-5 text-muted" />
            </button>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-5">
              {/* Attendance Title */}
              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  Attendance Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => {
                    setFormData({ ...formData, title: e.target.value });
                    if (errors.title) setErrors({ ...errors, title: "" });
                  }}
                  className={`w-full px-4 py-2.5 border rounded-lg text-sm ${
                    errors.title ? "border-red-300 bg-red-50" : "border-border"
                  }`}
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.title}
                  </p>
                )}
              </div>

              {/* Attendance Type */}
              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  Attendance Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      type: e.target.value as AttendanceType,
                      bandId: "",
                      unitId: "",
                      classBatchId: "",
                    });
                  }}
                  className="w-full px-4 py-2.5 border border-border rounded-lg text-sm"
                >
                  <option value="">Select type...</option>
                  {ATTENDANCE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Conditional Fields */}
              {(shouldShowBandField || shouldShowUnitField || shouldShowClassField) && (
                <div className="p-4 bg-[#F7F9FC] border border-border rounded-lg">
                  {shouldShowBandField && (
                    <div className="mb-4 last:mb-0">
                      <label className="block text-sm font-medium text-dark mb-2">
                        Select Band <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={formData.bandId}
                        onChange={(e) => setFormData({ ...formData, bandId: e.target.value })}
                        className="w-full px-4 py-2.5 border border-border rounded-lg text-sm"
                      >
                        <option value="">Select a band...</option>
                        {BANDS.map((band) => (
                          <option key={band.id} value={band.id}>
                            {band.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {shouldShowUnitField && (
                    <div className="mb-4 last:mb-0">
                      <label className="block text-sm font-medium text-dark mb-2">
                        Select Unit <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={formData.unitId}
                        onChange={(e) => setFormData({ ...formData, unitId: e.target.value })}
                        className="w-full px-4 py-2.5 border border-border rounded-lg text-sm"
                      >
                        <option value="">Select a unit...</option>
                        {UNITS.map((unit) => (
                          <option key={unit.id} value={unit.id}>
                            {unit.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {shouldShowClassField && (
                    <div>
                      <label className="block text-sm font-medium text-dark mb-2">
                        Select Class Batch <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={formData.classBatchId}
                        onChange={(e) => setFormData({ ...formData, classBatchId: e.target.value })}
                        className="w-full px-4 py-2.5 border border-border rounded-lg text-sm"
                      >
                        <option value="">Select a class batch...</option>
                        {CLASS_BATCHES.map((batch) => (
                          <option key={batch.id} value={batch.id}>
                            {batch.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-border rounded-lg text-sm resize-none"
                />
              </div>

              {/* Date and Mode */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">
                    Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-2.5 border border-border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">Mode</label>
                  <select
                    value={formData.mode}
                    onChange={(e) => setFormData({ ...formData, mode: e.target.value as AttendanceMode })}
                    className="w-full px-4 py-2.5 border border-border rounded-lg text-sm"
                  >
                    <option value="Physical">Physical</option>
                    <option value="Online">Online</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
              </div>

              {/* Attendance Numbers */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">Total</label>
                  <input
                    type="number"
                    value={formData.totalAttendance}
                    onChange={(e) => setFormData({ ...formData, totalAttendance: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 border border-border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">Adults</label>
                  <input
                    type="number"
                    value={formData.adults}
                    onChange={(e) => setFormData({ ...formData, adults: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 border border-border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">Youth</label>
                  <input
                    type="number"
                    value={formData.youth}
                    onChange={(e) => setFormData({ ...formData, youth: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 border border-border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">Children</label>
                  <input
                    type="number"
                    value={formData.children}
                    onChange={(e) => setFormData({ ...formData, children: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 border border-border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">First Timers</label>
                  <input
                    type="number"
                    value={formData.firstTimers}
                    onChange={(e) => setFormData({ ...formData, firstTimers: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 border border-border rounded-lg text-sm"
                  />
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-dark mb-2">Status</label>
                <div className="grid grid-cols-3 gap-3">
                  {(["Verified", "Pending", "Draft"] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setFormData({ ...formData, status })}
                      className={`p-3 border rounded-lg transition-all ${
                        formData.status === status
                          ? status === "Verified"
                            ? "border-green-500 bg-green-50 text-green-700"
                            : status === "Pending"
                            ? "border-yellow-500 bg-yellow-50 text-yellow-700"
                            : "border-gray-500 bg-gray-50 text-gray-700"
                          : "border-border text-muted"
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between p-6 border-t border-border bg-[#F7F9FC]">
            <button
              onClick={() => setShowArchiveConfirm(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50"
            >
              <Archive className="w-4 h-4" />
              Delete Record
            </button>
            <div className="flex gap-3">
              <button onClick={onClose} className="px-4 py-2 text-sm font-medium border rounded-lg hover:border-primary">
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-[#0086D6]"
              >
                <Save className="w-4 h-4" />
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Success Toast */}
      {/* {showSuccessToast && (
        <Toast message="Attendance record updated successfully!" type="success" onClose={() => setShowSuccessToast(false)} />
      )} */}

      {/* Delete Confirmation */}
      {showArchiveConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto rounded-full bg-red-100 flex items-center justify-center mb-4">
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-dark mb-2">Delete Attendance Record?</h3>
              <p className="text-sm text-muted">
                You are about to delete the attendance record for <strong>{record?.eventName}</strong>.
                This action cannot be undone.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowArchiveConfirm(false)}
                className="flex-1 px-4 py-2 text-sm font-medium border rounded-lg hover:border-primary"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}