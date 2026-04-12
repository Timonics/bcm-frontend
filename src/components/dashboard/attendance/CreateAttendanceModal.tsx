/**
 * CreateAttendanceModal.tsx
 *
 * Modal for creating a new attendance record.
 * Supports different attendance types with conditional fields.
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
  MapPin,
  Monitor,
} from "lucide-react";
import type {
  AttendanceType,
  AttendanceMode,
  CreateAttendanceData,
  Band,
  Unit,
  ClassBatch,
} from "@/types/attendance.types";
import styles from "@/styles/attendanceModal.module.css";

interface CreateAttendanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: CreateAttendanceData) => void;
  isSaving?: boolean;
}

// Mock data for dropdowns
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
  { id: "u6", name: "Technical Unit" },
];

const CLASS_BATCHES: ClassBatch[] = [
  { id: "c1", name: "Pre-Youth Class 2026" },
  { id: "c2", name: "BAPTJAN2026" },
  { id: "c3", name: "BAPTAUG2026" },
  { id: "c4", name: "ETSJAN2026" },
  { id: "c5", name: "ETSAUG2026" },
  { id: "c6", name: "Leadership Class 2026" },
];

const ATTENDANCE_TYPES: { value: AttendanceType; label: string; icon: React.ReactNode }[] = [
  { value: "General Service", label: "General Service", icon: <Users className="w-4 h-4" /> },
  { value: "Band Meeting", label: "Band Meeting", icon: <Music className="w-4 h-4" /> },
  { value: "Unit Meeting", label: "Unit Meeting", icon: <Grid3x3 className="w-4 h-4" /> },
  { value: "Class Session", label: "Class Session", icon: <GraduationCap className="w-4 h-4" /> },
  { value: "Special Program", label: "Special Program", icon: <Sparkles className="w-4 h-4" /> },
];

const ATTENDANCE_MODES: { value: AttendanceMode; label: string }[] = [
  { value: "Physical", label: "Physical" },
  { value: "Online", label: "Online" },
  { value: "Hybrid", label: "Hybrid" },
];

interface FormData {
  title: string;
  type: AttendanceType | "";
  description: string;
  date: string;
  mode: AttendanceMode;
  bandId: string;
  unitId: string;
  classBatchId: string;
}

export default function CreateAttendanceModal({
  isOpen,
  onClose,
  onSave,
  isSaving = false,
}: CreateAttendanceModalProps) {
  const [formData, setFormData] = useState<FormData>({
    title: "",
    type: "",
    description: "",
    date: "",
    mode: "Physical",
    bandId: "",
    unitId: "",
    classBatchId: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSuccess, setShowSuccess] = useState(false);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData({
        title: "",
        type: "",
        description: "",
        date: "",
        mode: "Physical",
        bandId: "",
        unitId: "",
        classBatchId: "",
      });
      setErrors({});
      setShowSuccess(false);
    }
  }, [isOpen]);

  const getTypeIcon = (type: AttendanceType | "") => {
    const found = ATTENDANCE_TYPES.find((t) => t.value === type);
    return found?.icon || <ClipboardCheck className="w-4 h-4" />;
  };

  const getConditionalClass = () => {
    if (formData.type === "Band Meeting") return styles.conditionalFieldBand;
    if (formData.type === "Unit Meeting") return styles.conditionalFieldUnit;
    if (formData.type === "Class Session") return styles.conditionalFieldClass;
    return "";
  };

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

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }

    const selectedBand = BANDS.find((b) => b.id === formData.bandId);
    const selectedUnit = UNITS.find((u) => u.id === formData.unitId);
    const selectedClass = CLASS_BATCHES.find((c) => c.id === formData.classBatchId);

    const attendanceData: CreateAttendanceData = {
      title: formData.title,
      type: formData.type as AttendanceType,
      description: formData.description || undefined,
      date: formData.date,
      mode: formData.mode,
      bandId: formData.bandId || undefined,
      bandName: selectedBand?.name,
      unitId: formData.unitId || undefined,
      unitName: selectedUnit?.name,
      classBatchId: formData.classBatchId || undefined,
      classBatchName: selectedClass?.name,
    };

    onSave(attendanceData);
    setShowSuccess(true);

    setTimeout(() => {
      setShowSuccess(false);
      onClose();
    }, 2000);
  };

  const handleClose = () => {
    if (!isSaving && !showSuccess) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalBackdrop} onClick={handleClose}>
      <div className={styles.modalContainer} onClick={(e) => e.stopPropagation()}>
        {/* Success State */}
        {showSuccess ? (
          <div className={styles.successContainer}>
            <div className={styles.successIcon}>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h3 className={styles.successTitle}>Attendance Created!</h3>
            <p className={styles.successMessage}>
              Your attendance record has been created successfully.
            </p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className={styles.modalHeader}>
              <div className={styles.headerLeft}>
                <div className={styles.headerIconBox}>
                  <ClipboardCheck className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className={styles.headerTitle}>Create Attendance</h2>
                  <p className={styles.headerSubtitle}>
                    Record attendance for a service or event
                  </p>
                </div>
              </div>
              <button onClick={handleClose} className={styles.closeBtn} disabled={isSaving}>
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Content */}
            <div className={styles.formContent}>
              {/* Attendance Title */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  Attendance Title <span className={styles.required}>*</span>
                </label>
                <div className={styles.inputWrapper}>
                  <FileText className={styles.inputIcon} />
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => {
                      setFormData({ ...formData, title: e.target.value });
                      if (errors.title) setErrors({ ...errors, title: "" });
                    }}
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

              {/* Attendance Type */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  Attendance Type <span className={styles.required}>*</span>
                </label>
                <div className={styles.inputWrapper}>
                  <div className={styles.inputIcon}>{getTypeIcon(formData.type)}</div>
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
                      if (errors.type) setErrors({ ...errors, type: "" });
                    }}
                    className={`${styles.select} ${errors.type ? styles.selectError : ""}`}
                  >
                    <option value="">Select attendance type...</option>
                    {ATTENDANCE_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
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

              {/* Conditional Fields */}
              {(shouldShowBandField || shouldShowUnitField || shouldShowClassField) && (
                <div className={`${styles.conditionalField} ${getConditionalClass()}`}>
                  {shouldShowBandField && (
                    <div>
                      <label className={styles.formLabel}>
                        Select Band <span className={styles.required}>*</span>
                      </label>
                      <div className={styles.inputWrapper}>
                        <Music className={styles.inputIcon} />
                        <select
                          value={formData.bandId}
                          onChange={(e) => {
                            setFormData({ ...formData, bandId: e.target.value });
                            if (errors.bandId) setErrors({ ...errors, bandId: "" });
                          }}
                          className={`${styles.select} ${errors.bandId ? styles.selectError : ""}`}
                        >
                          <option value="">Select a band...</option>
                          {BANDS.map((band) => (
                            <option key={band.id} value={band.id}>
                              {band.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      {errors.bandId && (
                        <div className={styles.errorMessage}>
                          <AlertCircle className={styles.errorIcon} />
                          <span>{errors.bandId}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {shouldShowUnitField && (
                    <div>
                      <label className={styles.formLabel}>
                        Select Unit <span className={styles.required}>*</span>
                      </label>
                      <div className={styles.inputWrapper}>
                        <Grid3x3 className={styles.inputIcon} />
                        <select
                          value={formData.unitId}
                          onChange={(e) => {
                            setFormData({ ...formData, unitId: e.target.value });
                            if (errors.unitId) setErrors({ ...errors, unitId: "" });
                          }}
                          className={`${styles.select} ${errors.unitId ? styles.selectError : ""}`}
                        >
                          <option value="">Select a unit...</option>
                          {UNITS.map((unit) => (
                            <option key={unit.id} value={unit.id}>
                              {unit.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      {errors.unitId && (
                        <div className={styles.errorMessage}>
                          <AlertCircle className={styles.errorIcon} />
                          <span>{errors.unitId}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {shouldShowClassField && (
                    <div>
                      <label className={styles.formLabel}>
                        Select Class Batch <span className={styles.required}>*</span>
                      </label>
                      <div className={styles.inputWrapper}>
                        <GraduationCap className={styles.inputIcon} />
                        <select
                          value={formData.classBatchId}
                          onChange={(e) => {
                            setFormData({ ...formData, classBatchId: e.target.value });
                            if (errors.classBatchId) setErrors({ ...errors, classBatchId: "" });
                          }}
                          className={`${styles.select} ${errors.classBatchId ? styles.selectError : ""}`}
                        >
                          <option value="">Select a class batch...</option>
                          {CLASS_BATCHES.map((batch) => (
                            <option key={batch.id} value={batch.id}>
                              {batch.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      {errors.classBatchId && (
                        <div className={styles.errorMessage}>
                          <AlertCircle className={styles.errorIcon} />
                          <span>{errors.classBatchId}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Description */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Add any additional notes or details..."
                  rows={3}
                  className={styles.textarea}
                />
              </div>

              {/* Date and Mode */}
              <div className={styles.grid2}>
                {/* Attendance Date */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>
                    Attendance Date <span className={styles.required}>*</span>
                  </label>
                  <div className={styles.inputWrapper}>
                    <Calendar className={styles.inputIcon} />
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => {
                        setFormData({ ...formData, date: e.target.value });
                        if (errors.date) setErrors({ ...errors, date: "" });
                      }}
                      className={`${styles.input} ${errors.date ? styles.inputError : ""}`}
                    />
                  </div>
                  {errors.date && (
                    <div className={styles.errorMessage}>
                      <AlertCircle className={styles.errorIcon} />
                      <span>{errors.date}</span>
                    </div>
                  )}
                </div>

                {/* Attendance Mode */}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>
                    Attendance Mode <span className={styles.required}>*</span>
                  </label>
                  <div className={styles.inputWrapper}>
                    <Monitor className={styles.inputIcon} />
                    <select
                      value={formData.mode}
                      onChange={(e) =>
                        setFormData({ ...formData, mode: e.target.value as AttendanceMode })
                      }
                      className={styles.select}
                    >
                      {ATTENDANCE_MODES.map((mode) => (
                        <option key={mode.value} value={mode.value}>
                          {mode.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Info Box */}
              <div className={styles.infoBox}>
                <Monitor className={styles.infoIcon} />
                <div>
                  <p className={styles.infoTitle}>Attendance Mode Information:</p>
                  <ul className={styles.infoList}>
                    <li className={styles.infoListItem}>
                      <strong>Physical:</strong> In-person attendance only
                    </li>
                    <li className={styles.infoListItem}>
                      <strong>Online:</strong> Virtual attendance only
                    </li>
                    <li className={styles.infoListItem}>
                      <strong>Hybrid:</strong> Both in-person and virtual attendance
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className={styles.modalFooter}>
              <button onClick={handleClose} className={styles.cancelBtn} disabled={isSaving}>
                Cancel
              </button>
              <button onClick={handleSubmit} className={styles.submitBtn} disabled={isSaving}>
                {isSaving ? (
                  <>
                    <svg
                      className="animate-spin w-4 h-4"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Creating...
                  </>
                ) : (
                  <>
                    <ClipboardCheck className="w-4 h-4" />
                    Create Attendance
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}