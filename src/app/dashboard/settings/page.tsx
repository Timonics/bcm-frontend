"use client";

/**
 * Settings page — placeholder.
 *
 * The backend exposes 14 settings endpoints (general, attendance,
 * attendance-rules, band-overgrowth, leadership-tenure,
 * membership-rules, notification-rules) but the live schemas are
 * empty (no field names documented). Until the schemas are filled in,
 * the Settings page is intentionally a "Coming soon" placeholder so
 * users aren't tempted to write JSON blobs that may not save properly.
 *
 * Future work: replace this with typed forms per module.
 */

import Link from "next/link";
import { Settings, Clock4, ArrowLeft } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="space-y-6 p-4">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-sm text-[#8F9BB3] hover:text-[#222B45]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-[#EDF1F7] shadow-sm p-12 text-center mt-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#EEF4FF] mb-6">
          <Settings className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-2xl font-semibold text-[#222B45] mb-2">Settings</h1>
        <p className="text-sm text-[#8F9BB3] mb-6">
          System-wide preferences and rules
        </p>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 text-amber-700 text-sm border border-amber-200 mb-6">
          <Clock4 className="w-4 h-4" />
          Coming soon
        </div>

        <p className="text-sm text-[#8F9BB3] leading-relaxed max-w-md mx-auto">
          The settings editor is being rebuilt to provide typed, module-by-module
          forms for general settings, attendance rules, leadership tenure,
          band overgrowth, membership rules, and notification preferences.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8 text-left">
          {[
            "General Settings",
            "Attendance Settings",
            "Attendance Rules",
            "Band Overgrowth Rules",
            "Leadership Tenure",
            "Membership Rules",
            "Notification Rules",
          ].map((label) => (
            <div
              key={label}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#F7F9FC] text-sm text-[#8F9BB3]"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#8F9BB3]" />
              {label}
            </div>
          ))}
        </div>

        <p className="text-xs text-[#8F9BB3] mt-8">
          These will return once the per-module forms are in place.
        </p>
      </div>
    </div>
  );
}
