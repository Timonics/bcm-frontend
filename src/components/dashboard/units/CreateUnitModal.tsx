"use client";

import { useState, useEffect } from "react";
import { X, Grid3x3, CheckCircle, Trash } from "lucide-react";
import styles from "@/styles/unitModal.module.css";

interface LeadershipRole {
  id: string;
  name: string;
  description: string;
}

interface CreateUnitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: UnitFormData) => void;
  editData?: {
    id: string;
    name: string;
    code: string;
    description: string;
    status: "Active" | "Inactive";
    selectedRoles: string[];
  };
}

export interface UnitFormData {
  unitName: string;
  unitCode: string;
  unitDescription: string;
  status: "Active" | "Inactive";
  selectedRoles: string[];
}

const DEFAULT_ROLES: LeadershipRole[] = [
  {
    id: "head",
    name: "Head of Unit",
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

export default function CreateUnitModal({ isOpen, onClose, onSave, editData }: CreateUnitModalProps) {
  const isEditMode = !!editData;
  
  const [formData, setFormData] = useState<UnitFormData>({
    unitName: "",
    unitCode: "",
    unitDescription: "",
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
          unitName: editData.name,
          unitCode: editData.code,
          unitDescription: editData.description,
          status: editData.status,
          selectedRoles: editData.selectedRoles,
        });
      } else {
        setFormData({
          unitName: "",
          unitCode: "",
          unitDescription: "",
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

    if (!formData.unitName.trim()) {
      newErrors.unitName = "Unit name is required";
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
    field: keyof UnitFormData,
    value: string | boolean | string[],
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
    console.log("Unit archived:", formData.unitName);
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
        {/* Success state */}
        {showSuccess && (
          <div className={styles.successOverlay}>
            <div className={styles.successContent}>
              <CheckCircle width={48} height={48} className={styles.successIcon} />
              <p className={styles.successText}>
                Unit {isEditMode ? "updated" : "created"} successfully!
              </p>
            </div>
          </div>
        )}

        {!showSuccess && (
          <>
            {/* Archive Confirmation Dialog */}
            {showArchiveConfirm && (
              <div className={styles.archiveDialogOverlay}>
                <div className={styles.archiveDialog}>
                  <div className={styles.archiveHeader}>
                    <div className={styles.archiveIcon}>
                      <Trash width={24} height={24} />
                    </div>
                    <h3 className={styles.archiveTitle}>Archive Unit?</h3>
                    <p className={styles.archiveSubtitle}>This action can be undone later</p>
                  </div>

                  <div className={styles.archiveContent}>
                    <p className={styles.archiveInfo}>Archiving {formData.unitName} will:</p>
                    <ul className={styles.archiveList}>
                      <li>
                        <span className={styles.checkmark}>✓</span>
                        Keep all existing members and their data
                      </li>
                      <li>
                        <span className={styles.checkmark}>✓</span>
                        Remove unit from assignment dropdowns
                      </li>
                      <li>
                        <span className={styles.checkmark}>✓</span>
                        Preserve historical unit records and reports
                      </li>
                      <li>
                        <span className={styles.checkmark}>✓</span>
                        Members retain their unit history
                      </li>
                      <li>
                        <span className={styles.checkmark}>✓</span>
                        Can be restored at any time
                      </li>
                    </ul>

                    <div className={styles.archiveNotice}>
                      <p className={styles.archiveNoticeTitle}>Active Members Notice</p>
                      <p className={styles.archiveNoticeText}>
                        This unit currently has {formData.unitName === "Teaching Unit" || formData.unitName === "Music Ministry" ? "multiple" : "several"} active members. They will retain their unit assignment history, but the unit will no longer appear in assignment dropdowns for new assignments.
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
                    <button
                      onClick={handleArchive}
                      className={styles.dangerButtonLarge}
                    >
                      Archive Unit
                    </button>
                  </div>
                </div>
              </div>
            )}
            {/* Header */}
            <div className={styles.header}>
              <div className={styles.headerTitle}>
                <div className={styles.headerIcon}>
                  <Grid3x3 width={24} height={24} />
                </div>
                <div>
                  <h2 className={styles.title}>
                    {isEditMode ? "Edit Unit" : "Add New Unit"}
                  </h2>
                  <p className={styles.subtitle}>
                    {isEditMode 
                      ? "Update unit details and leadership structure"
                      : "Create a new church unit with default leadership structure"}
                  </p>
                </div>
              </div>
              <button onClick={onClose} className={styles.closeBtn} aria-label="Close modal">
                <X width={24} height={24} />
              </button>
            </div>

            {/* Content */}
            <div className={styles.content}>
              <div className={styles.step}>
                {/* Step 1 Header */}
                <div className={styles.stepHeader}>
                  <div className={styles.stepNumber}>1</div>
                  <h3 className={styles.stepTitle}>Basic Information</h3>
                </div>

                {/* Unit Name */}
                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Unit Name <span className={styles.required}>*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.unitName}
                    onChange={(e) => handleInputChange("unitName", e.target.value)}
                    placeholder="e.g., Teaching Unit, Media Team, Welfare Unit"
                    className={`${styles.input} ${errors.unitName ? styles.inputError : ""}`}
                    disabled={showSuccess}
                  />
                  {errors.unitName && (
                    <span className={styles.errorText}>{errors.unitName}</span>
                  )}
                </div>

                {/* Unit Code */}
                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Unit Code or Abbreviation{" "}
                    <span className={styles.optional}>(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.unitCode}
                    onChange={(e) => handleInputChange("unitCode", e.target.value)}
                    placeholder="e.g., TCH, MED, WEL"
                    className={styles.input}
                    maxLength={10}
                    disabled={showSuccess}
                  />
                  <p className={styles.hint}>Short code for quick identification and reports</p>
                </div>

                {/* Unit Description */}
                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Unit Description <span className={styles.optional}>(Optional)</span>
                  </label>
                  <textarea
                    value={formData.unitDescription}
                    onChange={(e) => handleInputChange("unitDescription", e.target.value)}
                    placeholder="Describe the unit's purpose, responsibilities, and activities..."
                    className={styles.textarea}
                    maxLength={500}
                    rows={4}
                    disabled={showSuccess}
                  />
                  <p className={styles.charCount}>
                    {formData.unitDescription.length} / 500 characters
                  </p>
                </div>
              </div>

              {/* Step 2 Header */}
              <div className={styles.step}>
                <div className={styles.stepHeader}>
                  <div className={styles.stepNumber}>2</div>
                  <div>
                    <h3 className={styles.stepTitle}>Default Leadership Roles</h3>
                    <p className={styles.stepSubtitle}>Optional</p>
                  </div>
                </div>

                {/* Info Alert */}
                <div className={styles.infoAlert}>
                  <p>
                    Select the default leadership positions for this unit. These roles can be assigned to members later. You can also add custom roles after the unit is created.
                  </p>
                </div>

                {/* Roles */}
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
                          {isSelected && <CheckCircle width={18} height={18} className={styles.checkIcon} />}
                        </div>
                        <div className={styles.roleInfo}>
                          <h4 className={styles.roleName}>{role.name}</h4>
                          <p className={styles.roleDescription}>{role.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Selection Summary */}
                {formData.selectedRoles.length > 0 && (
                  <div className={styles.selectionSummary}>
                    <div className={styles.summaryIcon}>
                      <CheckCircle width={18} height={18} />
                    </div>
                    <div className={styles.summaryText}>
                      <strong>{formData.selectedRoles.length} leadership roles selected</strong>
                      <p>These roles will be available for assignment when you add members to this unit.</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Step 3 - Unit Status */}
              <div className={styles.step}>
                <div className={styles.stepHeader}>
                  <div className={styles.stepNumber}>3</div>
                  <h3 className={styles.stepTitle}>Unit Status</h3>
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
                    Unit is active and available for member assignment
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className={styles.footer}>
              <div className={styles.footerLeft}>
                {isEditMode && (
                  <button
                    onClick={() => setShowArchiveConfirm(true)}
                    className={styles.dangerButton}
                    disabled={showSuccess}
                  >
                    Archive Unit
                  </button>
                )}
              </div>
              <div className={styles.footerRight}>
                <button
                  onClick={onClose}
                  className={styles.secondaryButton}
                  disabled={showSuccess}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className={styles.primaryButton}
                  disabled={showSuccess}
                >
                  <Grid3x3 width={18} height={18} />
                  Save Unit
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
