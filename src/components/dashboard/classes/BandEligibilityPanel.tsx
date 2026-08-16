"use client";

import { Music, RefreshCw } from "lucide-react";
import { MouseEventHandler } from "react";

export default function BandEligibilityPanel({
  pendingCount,
  approvedCount,
  notEligibleCount,
  onBulkApprove,
  onBulkReject,
}: {
  pendingCount: number;
  approvedCount: number;
  notEligibleCount: number;
  onBulkApprove?: MouseEventHandler;
  onBulkReject?: MouseEventHandler;
}) {
  return (
    <div className="mt-4 rounded-xl border border-border bg-[#F7FFFB] p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-green-600"><Music className="h-6 w-6" /></div>
          <div>
            <h4 className="text-base font-semibold text-dark">Band Eligibility Management</h4>
            <p className="text-sm text-muted">{pendingCount} participants are awaiting band eligibility review</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onBulkApprove} className="inline-flex h-10 items-center gap-2 rounded-md bg-green-600 px-4 text-sm font-medium text-white"><Music className="h-4 w-4" />Approve for Band ({pendingCount})</button>
          <button onClick={onBulkReject} className="inline-flex h-10 items-center gap-2 rounded-md border border-red-200 bg-white px-4 text-sm font-medium text-red-600"><RefreshCw className="h-4 w-4 text-red-600" />Mark Not Eligible ({pendingCount})</button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-green-100 bg-green-50 p-3">
          <div className="flex items-start gap-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-700"><Music className="h-5 w-5" /></div>
            <div>
              <div className="font-semibold text-green-800">Approve for Band</div>
              <div className="text-sm text-green-700">Approved members become eligible for band assignment and service</div>
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-red-100 bg-red-50 p-3">
          <div className="flex items-start gap-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-700"><RefreshCw className="h-5 w-5" /></div>
            <div>
              <div className="font-semibold text-red-800">Mark Not Eligible</div>
              <div className="text-sm text-red-700">Members not meeting criteria require further review</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-4 text-sm">
        <div className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-orange-500 inline-block" /> Pending: {pendingCount}</div>
        <div className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-green-500 inline-block" /> Approved: {approvedCount}</div>
        <div className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-red-500 inline-block" /> Not Eligible: {notEligibleCount}</div>
      </div>
    </div>
  );
}
