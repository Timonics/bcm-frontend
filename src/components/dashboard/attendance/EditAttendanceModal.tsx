"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  ClipboardCheck,
  Calendar,
  FileText,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Archive,
  Save,
  Users,
} from "lucide-react";
import type { AttendanceRecord } from "@/types/attendance.types";
import styles from "@/styles/attendanceModal.module.css";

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
  const [status, setStatus] = useState<"Verified" | "Pending" | "Draft">(
    "Pending",
  );
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  useEffect(() => {
    if (isOpen && record) {
      setStatus(record.status);
      setShowDeleteConfirm(false);
      setShowSuccessToast(false);
    }
  }, [isOpen, record]);

  const handleCloseSession = () => {
    if (!record) return;
    onSave({ id: record.id, data: { status: "Verified" } });
    setShowSuccessToast(true);
    setTimeout(() => onClose(), 1500);
  };

  const handleDelete = () => {
    if (record && onDelete) {
      onDelete(record.id);
      setShowSuccessToast(true);
      setTimeout(() => onClose(), 1500);
    }
  };

  if (!isOpen || !record) return null;

  const canClose = record.status !== "Verified";

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        />
        <div className="relative bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <ClipboardCheck className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-dark">
                  Attendance Record
                </h2>
                <p className="text-sm text-muted mt-0.5">
                  {record.eventName} –{" "}
                  {new Date(record.date).toLocaleDateString()}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-[#F7F9FC] rounded-lg"
            >
              <X className="w-5 h-5 text-muted" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-5">
              {/* Read-only info */}
              <div className="bg-[#F7F9FC] p-4 rounded-lg space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <FileText className="w-4 h-4 text-primary" />
                  <span className="font-medium">Event:</span>
                  <span>{record.eventName}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <ClipboardCheck className="w-4 h-4 text-primary" />
                  <span className="font-medium">Type:</span>
                  <span>{record.eventType}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-primary" />
                  <span className="font-medium">Date:</span>
                  <span>{new Date(record.date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Users className="w-4 h-4 text-primary" />
                  <span className="font-medium">Total Attendance:</span>
                  <span>{record.totalAttendance}</span>
                </div>
              </div>

              {/* Status Control */}
              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  Current Status
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(["Verified", "Pending", "Draft"] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      disabled={s !== "Verified" || !canClose}
                      onClick={() => setStatus(s)}
                      className={`p-3 border rounded-lg transition-all ${
                        status === s
                          ? s === "Verified"
                            ? "border-green-500 bg-green-50 text-green-700"
                            : s === "Pending"
                              ? "border-yellow-500 bg-yellow-50 text-yellow-700"
                              : "border-gray-500 bg-gray-50 text-gray-700"
                          : "border-border text-muted bg-white"
                      } ${s !== "Verified" ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                {canClose && status !== "Verified" && (
                  <p className="mt-2 text-xs text-blue-600 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    Click "Verified" to close this session.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between p-6 border-t border-border bg-[#F7F9FC]">
            {onDelete && (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50"
              >
                <Archive className="w-4 h-4" />
                Delete Record
              </button>
            )}
            <div className="flex gap-3 ml-auto">
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium border rounded-lg hover:border-primary"
              >
                Cancel
              </button>
              <button
                onClick={handleCloseSession}
                disabled={!canClose}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-lg ${
                  canClose
                    ? "bg-primary hover:bg-[#0086D6]"
                    : "bg-gray-400 cursor-not-allowed"
                }`}
              >
                <Save className="w-4 h-4" />
                Close Session
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto rounded-full bg-red-100 flex items-center justify-center mb-4">
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-dark mb-2">
                Delete Attendance Record?
              </h3>
              <p className="text-sm text-muted">
                This action cannot be undone. The session will be permanently
                removed.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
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

      {/* Success Toast (you can use Sonner instead) */}
      {showSuccessToast && (
        <div className="fixed bottom-4 right-4 z-50 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg">
          ✅ Operation successful
        </div>
      )}
    </>
  );
}
