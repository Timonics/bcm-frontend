"use client";

/**
 * page.tsx — Notifications Inbox
 *
 * Renders the full recent-activity feed from the live /dashboard/recent-activity
 * endpoint as a notifications inbox. The backend has no dedicated /notifications
 * endpoint; this surfaces the same events for the "View All" link in the
 * dashboard.
 *
 * Each item shows title, type, description, timestamp. Pagination is omitted —
 * typical congregation sizes keep the feed short enough to fit on one page.
 */

import { useState } from "react";
import { Bell, ArrowLeft, Search, Crown, Music, Grid3x3, Briefcase, UserPlus, GraduationCap, Users, Activity, AlertCircle, Clock } from "lucide-react";
import Link from "next/link";
import { useRecentActivity } from "@/hooks/useDashboard";
import type { RecentActivityItem } from "@/types/dashboard.types";
import AlertDetailModal from "@/components/dashboard/home/AlertDetailModal";

const formatTimestamp = (iso: string) => {
  try {
    return new Date(iso).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
};

const priorityStyle: Record<
  string,
  { bg: string; color: string; label: string }
> = {
  high: { bg: "#fef2f2", color: "#dc2626", label: "High Priority" },
  medium: { bg: "#fff7ed", color: "#ea580c", label: "Medium" },
  success: { bg: "#f0fdf4", color: "#16a34a", label: "Success" },
};

const getIcon = (type: string) => {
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

const getPriority = (type: string): string => {
  if (type === "leadership_expiring" || type === "urgent") return "high";
  if (type === "member_pending") return "medium";
  return "success";
};

export default function NotificationsPage() {
  const { data, isLoading, error } = useRecentActivity();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<RecentActivityItem | null>(null);

  const filtered = (data ?? []).filter((a) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      a.title?.toLowerCase().includes(q) ||
      a.description?.toLowerCase().includes(q) ||
      a.type?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 p-4">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#EDF1F7] hover:bg-[#F7F9FC]"
          aria-label="Back to dashboard"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-semibold text-[#222B45] flex items-center gap-2">
            <Bell className="w-6 h-6 text-primary" />
            Notifications &amp; Activity
          </h1>
          <p className="text-sm text-[#8F9BB3] mt-1">
            Recent events and alerts from across the church
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-[#EDF1F7] p-4 flex items-center gap-3">
        <label className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8F9BB3]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notifications..."
            className="w-full pl-10 pr-3 py-2 border border-[#EDF1F7] rounded-lg"
          />
        </label>
        <span className="text-xs text-[#8F9BB3]">
          {filtered.length} {filtered.length === 1 ? "item" : "items"}
        </span>
      </div>

      {/* List */}
      <div className="bg-white rounded-xl border border-[#EDF1F7] overflow-hidden">
        {isLoading && (
          <div className="p-8 text-center text-[#8F9BB3]">
            Loading notifications...
          </div>
        )}

        {error && !isLoading && (
          <div className="p-8 text-center text-red-600">
            Failed to load notifications. The dashboard requires an active session.
          </div>
        )}

        {!isLoading && !error && filtered.length === 0 && (
          <div className="p-12 text-center text-[#8F9BB3]">
            <Bell className="w-12 h-12 mx-auto mb-3" />
            <p className="font-medium text-[#222B45]">No notifications</p>
            <p className="text-sm mt-1">
              {search
                ? "Try a different search term"
                : "When activity happens, it will appear here"}
            </p>
          </div>
        )}

        {!isLoading && !error && filtered.length > 0 && (
          <ul className="divide-y divide-[#EDF1F7]">
            {filtered.map((a, idx) => {
              const priority = getPriority(a.type);
              const pStyle = priorityStyle[priority];
              const Icon = getIcon(a.type);
              return (
                <li
                  key={`${a.createdAt}-${idx}`}
                  className="flex items-start gap-3 p-4 cursor-pointer hover:bg-[#F7F9FC]"
                  onClick={() => setSelected(a)}
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: pStyle.bg }}
                  >
                    <Icon
                      className="w-5 h-5"
                      style={{ color: pStyle.color }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium text-[#222B45]">{a.title}</p>
                      <span
                        className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium flex-shrink-0"
                        style={{
                          background: pStyle.bg,
                          color: pStyle.color,
                          borderColor: `${pStyle.color}33`,
                        }}
                      >
                        {pStyle.label}
                      </span>
                    </div>
                    <p className="text-sm text-[#8F9BB3] mt-1 line-clamp-2">
                      {a.description}
                    </p>
                    <p className="text-xs text-[#8F9BB3] mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {formatTimestamp(a.createdAt)}
                      {a.count ? ` · ${a.count} item${a.count > 1 ? "s" : ""}` : ""}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <AlertDetailModal
        activity={selected}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
