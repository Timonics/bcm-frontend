"use client";

import { Droplet, Calendar, Users } from "lucide-react";
import { MouseEventHandler, type ReactNode } from "react";

export default function BatchHeader({
  batchName,
  subtitle,
  dateRange,
  membersText,
  onBack,
  onEdit,
  onExport,
  statusBadge,
  variant,
}: {
  batchName: string;
  subtitle?: string;
  dateRange?: string;
  membersText?: string;
  statusBadge?: ReactNode;
  onBack?: MouseEventHandler;
  onEdit?: MouseEventHandler;
  onExport?: MouseEventHandler;
  variant?: 'card' | 'inline';
}) {
  const isCard = (variant ?? 'card') === 'card';

  return (
    <div className={isCard ? "rounded-xl bg-white p-6 shadow-sm" : "p-0"}>
      <div className="mb-3">
        <button onClick={onBack} className="text-sm text-muted inline-flex items-center gap-2 hover:text-sky-600">← Back to Class Management</button>
      </div>

      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-50 text-green-600"><Droplet className="h-6 w-6" /></div>
          <div>
            <h1 className="text-2xl font-semibold text-dark inline-flex items-center gap-3">{batchName} {statusBadge}</h1>
            {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
            <div className="mt-2 flex items-center gap-4 text-sm text-muted">
              {dateRange && <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-muted" /> <span>{dateRange}</span></div>}
              {membersText && <div className="flex items-center gap-2"><Users className="h-4 w-4 text-muted" /> <span>{membersText}</span></div>}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={onEdit} className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-white px-4 text-sm font-medium text-dark">Edit Batch</button>
          <button onClick={onExport} className="inline-flex h-10 items-center gap-2 rounded-md bg-blue-600 px-4 text-sm font-medium text-white">Export Report</button>
        </div>
      </div>
    </div>
  );
}
