"use client";

/**
 * AlertDetailModal.tsx
 *
 * Shows the full details of a single recent-activity item that the
 * dashboard surfaces as an "alert". Replaces the dead View button.
 */

import { X, Clock, AlertCircle, UserPlus, GraduationCap, Bell, Activity, Users, Music, Grid3x3, Briefcase, Crown } from "lucide-react";
import type { RecentActivityItem } from "@/types/dashboard.types";

interface AlertDetailModalProps {
  activity: RecentActivityItem | null;
  onClose: () => void;
}

const formatTimestamp = (iso: string) => {
  try {
    return new Date(iso).toLocaleString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
};

const getPriorityFromType = (type: string): "high" | "medium" | "success" => {
  if (type === "leadership_expiring" || type === "urgent") return "high";
  if (type === "member_pending") return "medium";
  return "success";
};

const priorityStyle: Record<
  "high" | "medium" | "success",
  { bg: string; color: string; label: string }
> = {
  high: { bg: "#fef2f2", color: "#dc2626", label: "High Priority" },
  medium: { bg: "#fff7ed", color: "#ea580c", label: "Medium" },
  success: { bg: "#f0fdf4", color: "#16a34a", label: "Success" },
};

const getIconFromType = (type: string) => {
  if (type.includes("leadership")) return Crown;
  if (type.includes("band")) return Music;
  if (type.includes("unit")) return Grid3x3;
  if (type.includes("department")) return Briefcase;
  if (type.includes("member")) return UserPlus;
  if (type.includes("class")) return GraduationCap;
  if (type.includes("committee")) return Users;
  if (type.includes("attendance")) return Activity;
  return AlertCircle;
};

export default function AlertDetailModal({
  activity,
  onClose,
}: AlertDetailModalProps) {
  if (!activity) return null;
  const priority = getPriorityFromType(activity.type);
  const pStyle = priorityStyle[priority];
  const Icon = getIconFromType(activity.type);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative bg-white rounded-xl shadow-2xl max-w-md w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3 p-6 border-b border-[#EDF1F7]">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ background: pStyle.bg }}
          >
            <Icon className="w-5 h-5" style={{ color: pStyle.color }} />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-semibold text-[#222B45]">
              {activity.title}
            </h2>
            <p className="text-xs text-[#8F9BB3] mt-1 flex items-center gap-1">
              <Clock className="w-3 h-3" /> {formatTimestamp(activity.createdAt)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-[#F7F9FC] rounded-lg"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <p className="text-xs font-medium text-[#8F9BB3] mb-1">
              Description
            </p>
            <p className="text-sm text-[#222B45]">{activity.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs font-medium text-[#8F9BB3] mb-1">Type</p>
              <p className="text-sm font-mono text-[#222B45]">
                {activity.type}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#8F9BB3] mb-1">Count</p>
              <p className="text-sm text-[#222B45]">
                {activity.count ?? 1}
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-[#8F9BB3] mb-1">Priority</p>
            <span
              className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium"
              style={{
                background: pStyle.bg,
                color: pStyle.color,
                borderColor: `${pStyle.color}33`,
              }}
            >
              <Bell className="w-3 h-3" />
              {pStyle.label}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end p-6 border-t border-[#EDF1F7]">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
