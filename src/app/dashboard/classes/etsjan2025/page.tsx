"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { AlarmClock, Check, Calendar, Users, Music, RefreshCw, MoreVertical, Eye, SquarePen, Trash2, Droplet } from "lucide-react";
import { api } from '@/lib/api';
import BatchHeader from '@/components/dashboard/classes/BatchHeader';
import BandEligibilityPanel from '@/components/dashboard/classes/BandEligibilityPanel';
import ParticipantsToolbar from '@/components/dashboard/classes/ParticipantsToolbar';
import { useRef } from "react";
import { EditBatchModal } from "@/components/dashboard/classes/EditBatchModal";

function OverviewCard({ title, value, subtitle, icon, iconClass }: { title: string; value: number | string; subtitle: string; icon: ReactNode; iconClass: string; }) {
  return (
    <Card className="rounded-xl border border-border shadow-sm ring-0">
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-muted">{title}</p>
            <p className="mt-1 text-2xl leading-none font-semibold text-dark">{value}</p>
            <p className="mt-2 text-sm text-muted">{subtitle}</p>
          </div>
          <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${iconClass}`}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ETSJAN2025Page() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [sourceFilter, setSourceFilter] = useState("All Sources");
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [isEditBatchModalOpen, setIsEditBatchModalOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const batchData = {
    batchName: "ETSJAN2025",
    intakeMonth: "January",
    year: 2025,
    capacity: 60,
    description: "Establishment Class for January 2025 intake, teaching church doctrine and preparing members for band service.",
  };

  const initialParticipants = useMemo(() => [
    { id: 1, name: "Kwame Asante", enrolled: "Jan 5, 2025", source: "Baptismal Class", attendance: { attended: 15, total: 16 }, bandStatus: "Pending" },
    { id: 2, name: "Ama Ofori", enrolled: "Jan 5, 2025", source: "Baptismal Class", attendance: { attended: 16, total: 16 }, bandStatus: "Approved" },
    { id: 3, name: "Kofi Mensah", enrolled: "Jan 8, 2025", source: "Direct Enrollment", attendance: { attended: 11, total: 16 }, bandStatus: "Not Eligible" },
  ], []);

  const [participantsState, setParticipantsState] = useState(() => initialParticipants);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const stats = useMemo(() => {
    const total = participantsState.length;
    const pending = participantsState.filter((p: any) => p.bandStatus === "Pending").length;
    const approved = participantsState.filter((p: any) => p.bandStatus === "Approved").length;
    const notEligible = participantsState.filter((p: any) => p.bandStatus === "Not Eligible").length;
    const avgAttendance = participantsState.length ? Math.round(participantsState.reduce((s: any, p: any) => s + (p.attendance.attended / p.attendance.total) * 100, 0) / participantsState.length) : 0;
    return { total, pending, approved, notEligible, avgAttendance };
  }, [participantsState]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return participantsState;
    return participantsState.filter((p: any) => p.name.toLowerCase().includes(q) || p.source.toLowerCase().includes(q));
  }, [participantsState, searchQuery]);

  function updateBandStatus(ids: number[], status: string) {
    setParticipantsState((prev: any) => prev.map((p: any) => (ids.includes(p.id) ? { ...p, bandStatus: status } : p)));
  }

  async function approveForBand(id: number) {
    try {
      const res = await api.patch(`/ets/batches/${batchData.batchName}/participants/${id}`, { bandStatus: 'Approved' });
      if (res.success) updateBandStatus([id], 'Approved');
      else console.error('Approve failed', res);
    } catch (err) { console.error(err); }
  }

  async function markNotEligible(id: number) {
    try {
      const res = await api.patch(`/ets/batches/${batchData.batchName}/participants/${id}`, { bandStatus: 'Not Eligible' });
      if (res.success) updateBandStatus([id], 'Not Eligible');
      else console.error('Mark not eligible failed', res);
    } catch (err) { console.error(err); }
  }

  async function bulkApprovePending() {
    const ids = selectedIds.length > 0 ? selectedIds : participantsState.filter((p: any) => p.bandStatus === 'Pending').map((p: any) => p.id);
    for (const id of ids) await approveForBand(id);
  }

  async function bulkRejectPending() {
    const ids = selectedIds.length > 0 ? selectedIds : participantsState.filter((p: any) => p.bandStatus === 'Pending').map((p: any) => p.id);
    for (const id of ids) await markNotEligible(id);
  }

  function toggleSelect(id: number) {
    const p = participantsState.find((x: any) => x.id === id);
    if (!p || p.bandStatus !== 'Pending') return;
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function selectAllVisible() { setSelectedIds(participantsState.filter((p: any) => p.bandStatus === 'Pending').map((p: any) => p.id)); }
  function clearSelection() { setSelectedIds([]); }
  const pendingCount = selectedIds.length > 0 ? selectedIds.length : participantsState.filter((p: any) => p.bandStatus === 'Pending').length;

  function exportCSV() {
    const rows = [["id", "name", "enrolled", "source", "attended", "total", "bandStatus"], ...filtered.map((p: any) => [p.id, p.name, p.enrolled, p.source, p.attendance.attended, p.attendance.total, p.bandStatus])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ETSJAN2025_participants_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      <BatchHeader
        batchName={batchData.batchName}
        subtitle={batchData.description}
        dateRange={"Jan 5, 2025 - Jun 30, 2025"}
        membersText={"48 / 60 Members"}
        onBack={() => router.push('/dashboard/classes')}
        onEdit={() => setIsEditBatchModalOpen(true)}
        onExport={exportCSV}
        statusBadge={<span className="ml-3 inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-sm text-blue-700">Completed</span>}
        variant="inline"
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <OverviewCard title="Total Participants" value={stats.total} subtitle="" icon={<Users className="h-7 w-7 text-primary" />} iconClass="bg-primary/10" />
        <OverviewCard title="Pending Band Review" value={stats.pending} subtitle="Awaiting band eligibility" icon={<AlarmClock className="h-7 w-7 text-orange-600" />} iconClass="bg-orange-100" />
        <OverviewCard title="Band Eligible" value={stats.approved} subtitle="Ready for band service" icon={<Music className="h-7 w-7 text-green-600" />} iconClass="bg-green-100" />
        <OverviewCard title="Avg. Attendance" value={`${stats.avgAttendance}%`} subtitle="" icon={<Calendar className="h-7 w-7 text-sky-600" />} iconClass="bg-sky-100" />
      </div>

      <div className="rounded-xl border border-border bg-white p-5">
        <h3 className="mb-4 text-lg font-semibold text-dark">Batch Leadership</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <Card className="rounded-lg"><CardContent><div className="flex items-center gap-3"><div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">P</div><div><div className="text-sm text-muted">Class Coordinator</div><div className="text-base font-semibold text-dark">Elder Jonathan Asare</div><div className="text-xs text-muted mt-1">+233 24 123 4567 • jonathan.asare@bcm.org</div></div></div></CardContent></Card>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-border bg-[#F7FAFF] p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-green-600"><Music className="h-6 w-6" /></div>
            <div>
              <h4 className="text-base font-semibold text-dark">Band Eligibility Management</h4>
              <p className="text-sm text-muted">{stats.pending} participants are awaiting band eligibility review</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="inline-flex h-10 items-center gap-2 rounded-md bg-green-600 px-4 text-sm font-medium text-white"><Music className="h-4 w-4" />Approve for Band ({pendingCount})</button>
            <button className="inline-flex h-10 items-center gap-2 rounded-md border border-red-200 bg-white px-4 text-sm font-medium text-red-600"><RefreshCw className="h-4 w-4 text-red-600" />Mark Not Eligible ({pendingCount})</button>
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
          <div className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-orange-500 inline-block" /> Pending: {stats.pending}</div>
          <div className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-green-500 inline-block" /> Approved: {stats.approved}</div>
          <div className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-red-500 inline-block" /> Not Eligible: {stats.notEligible}</div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-white p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-dark">Participants ({stats.total})</h3>
          <div className="flex items-center gap-2">
            <ParticipantsToolbar
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              sourceFilter={sourceFilter}
              setSourceFilter={setSourceFilter}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="text-left text-sm text-[#6B7A99]">
                <th className="px-4 py-3">
                  <input type="checkbox" onChange={(e) => (e.target.checked ? selectAllVisible() : clearSelection())} checked={selectedIds.length > 0 && selectedIds.length === filtered.filter((p: any) => p.bandStatus === 'Pending').length} />
                </th>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Enrollment Source</th>
                <th className="px-4 py-3">Attendance</th>
                <th className="px-4 py-3">Band Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p: any) => {
                const percent = Math.round((p.attendance.attended / p.attendance.total) * 100);
                const initials = p.name.split(" ").map((n:any)=>n[0]).slice(0,2).join("").toUpperCase();
                return (
                  <tr key={p.id} className="border-t border-border">
                    <td className="px-4 py-4"><input type="checkbox" checked={selectedIds.includes(p.id)} onChange={() => toggleSelect(p.id)} disabled={p.bandStatus !== 'Pending'} title={p.bandStatus !== 'Pending' ? 'Only pending participants can be selected' : 'Select participant'} /></td>
                    <td className="px-4 py-4"><div className="flex items-center gap-3"><div className="h-10 w-10 flex-shrink-0 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold">{initials}</div><div><div className="font-semibold text-dark">{p.name}</div><div className="text-xs text-muted">Enrolled: {p.enrolled}</div></div></div></td>
                    <td className="px-4 py-4"> <span className="inline-block rounded-md bg-[#EEF2FF] px-3 py-1 text-xs text-primary">{p.source}</span></td>
                    <td className="px-4 py-4"><div className="w-48"><div className="text-xs text-muted">{p.attendance.attended}/{p.attendance.total}</div><div className="mt-1 h-2 w-full rounded-full bg-slate-100"><div style={{ width: `${percent}%` }} className={`h-2 rounded-full ${percent >= 80 ? 'bg-green-500' : percent >= 60 ? 'bg-orange-500' : 'bg-red-500'}`} /></div><div className="text-xs mt-1">{percent}%</div></div></td>
                    <td className="px-4 py-4"><span className={`inline-flex items-center gap-2 rounded-md px-3 py-1 text-sm ${p.bandStatus === 'Approved' ? 'bg-green-50 text-green-700' : p.bandStatus === 'Pending' ? 'bg-orange-50 text-orange-700' : 'bg-red-50 text-red-700'}`}>{p.bandStatus}</span></td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2 justify-end relative">
                        {p.bandStatus === 'Pending' ? (
                          <>
                            <div className="flex items-center gap-2">
                              <button onClick={() => approveForBand(p.id)} className="inline-flex items-center gap-2 rounded-md bg-green-600 px-3 py-1 text-white text-sm"><Music className="h-4 w-4" />Approve</button>
                              <button onClick={() => markNotEligible(p.id)} className="inline-flex items-center gap-2 rounded-md border border-red-200 px-3 py-1 text-red-600 text-sm">Reject</button>
                            </div>
                          </>
                        ) : (
                          <div className="text-sm text-muted">—</div>
                        )}

                        <div className="relative">
                          <button className="ml-2 inline-flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-[#F7F9FC] hover:text-primary" onClick={() => setOpenMenuId(openMenuId === p.id ? null : p.id)} aria-haspopup="true" aria-expanded={openMenuId === p.id}>
                            <MoreVertical className="h-4 w-4" />
                          </button>

                          {openMenuId === p.id && (
                            <div ref={menuRef} className="absolute right-0 top-9 z-20 w-44 rounded-lg border border-border bg-white p-1 shadow-lg">
                              <button className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-dark transition-colors hover:bg-[#F7F9FC]"><Eye className="h-4 w-4 text-primary" />View Profile</button>
                              <button className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-dark transition-colors hover:bg-[#F7F9FC]"><SquarePen className="h-4 w-4 text-primary" />Edit Member</button>
                              <button className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-50"><Trash2 className="h-4 w-4" />Remove from Batch</button>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <EditBatchModal isOpen={isEditBatchModalOpen} onClose={() => setIsEditBatchModalOpen(false)} batchId="ETSJAN2025" initialData={batchData} apiPath="/ets/batches" onSaveSuccess={() => { console.log("Batch updated"); }} />
    </div>
  );
}
