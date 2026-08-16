"use client";

import { ChangeEventHandler } from "react";

export default function ParticipantsToolbar({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  sourceFilter,
  setSourceFilter,
}: {
  searchQuery: string;
  setSearchQuery: (s: string) => void;
  statusFilter: string;
  setStatusFilter: (s: string) => void;
  sourceFilter: string;
  setSourceFilter: (s: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search participants..." className="h-10 rounded-lg border border-border px-3 text-sm" />
      </div>
      <div className="flex items-center gap-2">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-10 rounded-lg border border-border bg-white px-3 text-sm">
          <option>All Status</option>
          <option>Pending</option>
          <option>Approved</option>
          <option>Not Eligible</option>
        </select>
        <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} className="h-10 rounded-lg border border-border bg-white px-3 text-sm">
          <option>All Sources</option>
          <option>Baptismal Class</option>
          <option>Direct Enrollment</option>
          <option>Transfer</option>
        </select>
      </div>
    </div>
  );
}
