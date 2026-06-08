"use client";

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
} from "lucide-react";
import type {
  SessionType,
  AttendanceMode,
  CreateAttendanceData,
} from "@/types/attendance.types";
import styles from "@/styles/attendanceModal.module.css";

interface CreateAttendanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: CreateAttendanceData) => void;
  isSaving?: boolean;
}

const ATTENDANCE_TYPES: {
  value: SessionType;
  label: string;
  icon: React.ReactNode;
}[] = [
  {
    value: "General Service",
    label: "General Service",
    icon: <Users className="w-4 h-4" />,
  },
  {
    value: "Band Meeting",
    label: "Band Meeting",
    icon: <Music className="w-4 h-4" />,
  },
  {
    value: "Unit Meeting",
    label: "Unit Meeting",
    icon: <Grid3x3 className="w-4 h-4" />,
  },
  {
    value: "Class Session",
    label: "Class Session",
    icon: <GraduationCap className="w-4 h-4" />,
  },
  {
    value: "Special Program",
    label: "Special Program",
    icon: <Sparkles className="w-4 h-4" />,
  },
];

const ATTENDANCE_MODES: { value: AttendanceMode; label: string }[] = [
  { value: "Physical", label: "Physical" },
  { value: "Online", label: "Online" },
  { value: "Hybrid", label: "Hybrid" },
];

export default function CreateAttendanceModal({
  isOpen,
  onClose,
  onSave,
  isSaving = false,
}: CreateAttendanceModalProps) {
  const [formData, setFormData] = useState({
    title: "",
    type: "" as SessionType | "",
    description: "",
    date: "",
    mode: "Physical" as AttendanceMode,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData({
        title: "",
        type: "",
        description: "",
        date: "",
        mode: "Physical",
      });
      setErrors({});
      setShowSuccess(false);
    }
  }, [isOpen]);

  const getTypeIcon = (type: SessionType | "") => {
    const found = ATTENDANCE_TYPES.find((t) => t.value === type);
    return found?.icon || <ClipboardCheck className="w-4 h-4" />;
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = "Title is required";
    if (!formData.type) newErrors.type = "Type is required";
    if (!formData.date) newErrors.date = "Date is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    const payload: CreateAttendanceData = {
      title: formData.title,
      type: formData.type as SessionType,
      description: formData.description || undefined,
      date: formData.date,
      mode: formData.mode,
    };

    onSave(payload);
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      onClose();
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <div
      className={styles.modalBackdrop}
      onClick={() => !isSaving && onClose()}
    >
      <div
        className={styles.modalContainer}
        onClick={(e) => e.stopPropagation()}
      >
        {showSuccess ? (
          <div className={styles.successContainer}>
            <div className={styles.successIcon}>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h3 className={styles.successTitle}>Attendance Created!</h3>
            <p className={styles.successMessage}>
              Session has been created successfully.
            </p>
          </div>
        ) : (
          <>
            <div className={styles.modalHeader}>
              <div className={styles.headerLeft}>
                <div className={styles.headerIconBox}>
                  <ClipboardCheck className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className={styles.headerTitle}>Create Attendance</h2>
                  <p className={styles.headerSubtitle}>
                    Record a new attendance session
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className={styles.closeBtn}
                disabled={isSaving}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className={styles.formContent}>
              {/* Title */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  Session Title <span className={styles.required}>*</span>
                </label>
                <div className={styles.inputWrapper}>
                  <FileText className={styles.inputIcon} />
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    placeholder="e.g., Sunday Morning Service"
                    className={`${styles.input} ${errors.title ? styles.inputError : ""}`}
                  />
                </div>
                {errors.title && (
                  <div className={styles.errorMessage}>
                    <AlertCircle className={styles.errorIcon} />
                    <span>{errors.title}</span>
                  </div>
                )}
              </div>

              {/* Type */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  Attendance Type <span className={styles.required}>*</span>
                </label>
                <div className={styles.inputWrapper}>
                  <div className={styles.inputIcon}>
                    {getTypeIcon(formData.type)}
                  </div>
                  <select
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        type: e.target.value as SessionType,
                      })
                    }
                    className={styles.select}
                  >
                    <option value="">Select type...</option>
                    {ATTENDANCE_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.type && (
                  <div className={styles.errorMessage}>
                    <AlertCircle className={styles.errorIcon} />
                    <span>{errors.type}</span>
                  </div>
                )}
              </div>

              {/* Description */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={3}
                  className={styles.textarea}
                  placeholder="Optional notes"
                />
              </div>

              {/* Date and Mode */}
              <div className={styles.grid2}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>
                    Date <span className={styles.required}>*</span>
                  </label>
                  <div className={styles.inputWrapper}>
                    <Calendar className={styles.inputIcon} />
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) =>
                        setFormData({ ...formData, date: e.target.value })
                      }
                      className={styles.input}
                    />
                  </div>
                  {errors.date && (
                    <div className={styles.errorMessage}>
                      <AlertCircle className={styles.errorIcon} />
                      <span>{errors.date}</span>
                    </div>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Mode</label>
                  <div className={styles.inputWrapper}>
                    <Monitor className={styles.inputIcon} />
                    <select
                      value={formData.mode}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          mode: e.target.value as AttendanceMode,
                        })
                      }
                      className={styles.select}
                    >
                      {ATTENDANCE_MODES.map((m) => (
                        <option key={m.value} value={m.value}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.modalFooter}>
              <button
                onClick={onClose}
                className={styles.cancelBtn}
                disabled={isSaving}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className={styles.submitBtn}
                disabled={isSaving}
              >
                {isSaving ? "Creating..." : "Create Session"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
