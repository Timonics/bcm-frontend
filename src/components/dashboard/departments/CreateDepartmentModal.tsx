"use client";

import { useState, useEffect } from "react";
import { X, Briefcase, CheckCircle, Trash } from "lucide-react";
import styles from "@/styles/departmentModal.module.css";

interface LeadershipRole {
  id: string;
  name: string;
  description: string;
}

interface CreateDepartmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: DepartmentFormData) => void;
  editData?: {
    id: string;
    name: string;
    code: string;
    description: string;
    status: "Active" | "Inactive";
    selectedRoles: string[];
  };
}

export interface DepartmentFormData {
  departmentName: string;
  departmentCode: string;
  departmentDescription: string;
  status: "Active" | "Inactive";
  selectedRoles: string[];
}

const DEFAULT_ROLES: LeadershipRole[] = [
  {
    id: "head",
    name: "Head of Department",
    description: "Primary leader and coordinator",
  },
  {
    id: "assistant",
    name: "Assistant Head",
    description: "Supports the head and acts in their absence",
  },
  {
    id: "secretary",
    name: "Secretary",
    description: "Manages records and communications",
  },
];

export default function CreateDepartmentModal({
  isOpen,
  onClose,
  onSave,
  editData,
}: CreateDepartmentModalProps) {
  const isEditMode = !!editData;

  const [formData, setFormData] = useState<DepartmentFormData>({
    departmentName: "",
    departmentCode: "",
    departmentDescription: "",
    status: "Active",
    selectedRoles: ["head", "assistant"],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (isEditMode && editData) {
        setFormData({
          departmentName: editData.name,
          departmentCode: editData.code,
          departmentDescription: editData.description,
          status: editData.status,
          selectedRoles: editData.selectedRoles,
        });
      } else {
        setFormData({
          departmentName: "",
          departmentCode: "",
          departmentDescription: "",
          status: "Active",
          selectedRoles: ["head", "assistant"],
        });
      }
      setErrors({});
      setShowSuccess(false);
    }
  }, [isOpen, editData, isEditMode]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.departmentName.trim()) {
      newErrors.departmentName = "Department name is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validateForm()) {
      onSave(formData);
      setShowSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    }
  };

  const handleInputChange = (
    field: keyof DepartmentFormData,
    value: string | boolean | string[]
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  const toggleRole = (roleId: string) => {
    setFormData((prev) => ({
      ...prev,
      selectedRoles: prev.selectedRoles.includes(roleId)
        ? prev.selectedRoles.filter((id) => id !== roleId)
        : [...prev.selectedRoles, roleId],
    }));
  };

  const handleArchive = () => {
    console.log("Department archived:", formData.departmentName);
    setShowSuccess(true);
    setTimeout(() => {
      onClose();
      setShowArchiveConfirm(false);
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <>
      <div className={styles.backdrop} onClick={onClose} />
      <div className={styles.modalContainer}>
        {showSuccess && (
          <div className={styles.successOverlay}>
            <div className={styles.successContent}>
              <CheckCircle width={48} height={48} className={styles.successIcon} />
              <p className={styles.successText}>
                Department {isEditMode ? "updated" : "created"} successfully!
              </p>
            </div>
          </div>
        )}

        {!showSuccess && (
          <>
            {showArchiveConfirm && (
              <div className={styles.archiveDialogOverlay}>
                <div className={styles.archiveDialog}>
                  <div className={styles.archiveHeader}>
                    <div className={styles.archiveIcon}>
                      <Trash width={24} height={24} />
                    </div>
                    <h3 className={styles.archiveTitle}>Archive Department?</h3>
                    <p className={styles.archiveSubtitle}>This action can be undone later</p>
                  </div>

                  <div className={styles.archiveContent}>
                    <p className={styles.archiveInfo}>
                      Archiving {formData.departmentName} will:
                    </p>
                    <ul className={styles.archiveList}>
                      <li>
                        <span className={styles.checkmark}>✓</span>
                        Keep all existing members and their data
                      </li>
                      <li>
                        <span className={styles.checkmark}>✓</span>
                        Remove department from assignment dropdowns
                      </li>
                      <li>
                        <span className={styles.checkmark}>✓</span>
                        Preserve historical department records and reports
                      </li>
                      <li>
                        <span className={styles.checkmark}>✓</span>
                        Members retain their department history
                      </li>
                      <li>
                        <span className={styles.checkmark}>✓</span>
                        Can be restored at any time
                      </li>
                    </ul>

                    <div className={styles.archiveNotice}>
                      <p className={styles.archiveNoticeTitle}>Active Members Notice</p>
                      <p className={styles.archiveNoticeText}>
                        This department currently has active members. They will retain their
                        department assignment history, but the department will no longer appear
                        in assignment dropdowns for new assignments.
                      </p>
                    </div>
                  </div>

                  <div className={styles.archiveFooter}>
                    <button
                      onClick={() => setShowArchiveConfirm(false)}
                      className={styles.secondaryButton}
                    >
                      Cancel
                    </button>
                    <button onClick={handleArchive} className={styles.dangerButtonLarge}>
                      Archive Department
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className={styles.header}>
              <div className={styles.headerTitle}>
                <div className={styles.headerIcon}>
                  <Briefcase width={24} height={24} />
                </div>
                <div>
                  <h2 className={styles.title}>
                    {isEditMode ? "Edit Department" : "Add Department"}
                  </h2>
                  <p className={styles.subtitle}>
                    {isEditMode
                      ? "Update department details and leadership structure"
                      : "Create a new church department with default leadership structure"}
                  </p>
                </div>
              </div>
              <button onClick={onClose} className={styles.closeBtn} aria-label="Close modal">
                <X width={24} height={24} />
              </button>
            </div>

            <div className={styles.content}>
              <div className={styles.step}>
                <div className={styles.stepHeader}>
                  <div className={styles.stepNumber}>1</div>
                  <h3 className={styles.stepTitle}>Basic Information</h3>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Department Name <span className={styles.required}>*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.departmentName}
                    onChange={(e) => handleInputChange("departmentName", e.target.value)}
                    placeholder="e.g., Children's Department, Youth Department"
                    className={`${styles.input} ${errors.departmentName ? styles.inputError : ""}`}
                    disabled={showSuccess}
                  />
                  {errors.departmentName && (
                    <span className={styles.errorText}>{errors.departmentName}</span>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Department Code or Abbreviation{" "}
                    <span className={styles.optional}>(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.departmentCode}
                    onChange={(e) => handleInputChange("departmentCode", e.target.value)}
                    placeholder="e.g., CHD, YTH, ADM"
                    className={styles.input}
                    maxLength={10}
                    disabled={showSuccess}
                  />
                  <p className={styles.hint}>Short code for quick identification and reports</p>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Department Description <span className={styles.optional}>(Optional)</span>
                  </label>
                  <textarea
                    value={formData.departmentDescription}
                    onChange={(e) => handleInputChange("departmentDescription", e.target.value)}
                    placeholder="Describe the department's purpose, responsibilities, and activities..."
                    className={styles.textarea}
                    maxLength={500}
                    rows={4}
                    disabled={showSuccess}
                  />
                  <p className={styles.charCount}>
                    {formData.departmentDescription.length} / 500 characters
                  </p>
                </div>
              </div>

              <div className={styles.step}>
                <div className={styles.stepHeader}>
                  <div className={styles.stepNumber}>2</div>
                  <div>
                    <h3 className={styles.stepTitle}>Default Leadership Roles</h3>
                    <p className={styles.stepSubtitle}>Optional</p>
                  </div>
                </div>

                <div className={styles.infoAlert}>
                  <p>
                    Select the default leadership positions for this department. These roles can
                    be assigned to members later. You can also add custom roles after the
                    department is created.
                  </p>
                </div>

                <div className={styles.rolesContainer}>
                  {DEFAULT_ROLES.map((role) => {
                    const isSelected = formData.selectedRoles.includes(role.id);
                    return (
                      <div
                        key={role.id}
                        className={`${styles.roleCard} ${isSelected ? styles.roleCardSelected : ""}`}
                        onClick={() => toggleRole(role.id)}
                      >
                        <div className={styles.roleCheckbox}>
                          <input
                            type="checkbox"
                            id={role.id}
                            checked={isSelected}
                            onChange={() => toggleRole(role.id)}
                            onClick={(e) => e.stopPropagation()}
                            disabled={showSuccess}
                          />
                          {isSelected && (
                            <CheckCircle width={18} height={18} className={styles.checkIcon} />
                          )}
                        </div>
                        <div className={styles.roleInfo}>
                          <h4 className={styles.roleName}>{role.name}</h4>
                          <p className={styles.roleDescription}>{role.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {formData.selectedRoles.length > 0 && (
                  <div className={styles.selectionSummary}>
                    <div className={styles.summaryIcon}>
                      <CheckCircle width={18} height={18} />
                    </div>
                    <div className={styles.summaryText}>
                      <strong>{formData.selectedRoles.length} leadership roles selected</strong>
                      <p>
                        These roles will be available for assignment when you add members to this
                        department.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className={styles.step}>
                <div className={styles.stepHeader}>
                  <div className={styles.stepNumber}>3</div>
                  <h3 className={styles.stepTitle}>Department Status</h3>
                </div>

                <div className={styles.statusSection}>
                  <div className={styles.statusToggle}>
                    <span className={styles.statusLabel}>Status</span>
                    <div className={styles.toggleSwitch}>
                      <input
                        type="checkbox"
                        id="status-toggle"
                        checked={formData.status === "Active"}
                        onChange={(e) =>
                          handleInputChange("status", e.target.checked ? "Active" : "Inactive")
                        }
                        className={styles.toggleInput}
                        disabled={showSuccess}
                      />
                      <label htmlFor="status-toggle" className={styles.toggleLabel} />
                    </div>
                    <span className={styles.statusValue}>{formData.status}</span>
                  </div>
                  <p className={styles.statusHint}>
                    Department is active and available for member assignment
                  </p>
                </div>
              </div>
            </div>

            <div className={styles.footer}>
              <div className={styles.footerLeft}>
                {isEditMode && (
                  <button
                    onClick={() => setShowArchiveConfirm(true)}
                    className={styles.dangerButton}
                    disabled={showSuccess}
                  >
                    Archive Department
                  </button>
                )}
              </div>
              <div className={styles.footerRight}>
                <button onClick={onClose} className={styles.secondaryButton} disabled={showSuccess}>
                  Cancel
                </button>
                <button onClick={handleSave} className={styles.primaryButton} disabled={showSuccess}>
                  <Briefcase width={18} height={18} />
                  Save Department
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
