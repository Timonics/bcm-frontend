"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { AlarmClock, Check, Calendar, Users, Music, Award, RefreshCw, MoreVertical, Eye, SquarePen, Trash2, Droplet } from "lucide-react";
import { useRef } from "react";
import { EditBatchModal } from "@/components/dashboard/classes/EditBatchModal";

function OverviewCard({
  title,
  value,
  subtitle,
  icon,
  iconClass,
}: {
  title: string;
  value: number | string;
  subtitle: string;
  icon: ReactNode;
  iconClass: string;
}) {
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

export default function BCJAN2024Page() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [isEditBatchModalOpen, setIsEditBatchModalOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const batchData = {
    batchName: "BCJAN2024",
    intakeMonth: "January",
    year: 2024,
    capacity: 50,
    description: "Baptismal Class for January 2024 intake, preparing members for water baptism and church membership.",
  };

  const initialParticipants = useMemo(
    () => [
      { id: 1, name: "Kwame Asante", enrolled: "Jan 5, 2024", source: "Pre-Youth", attendance: { attended: 12, total: 12 }, approval: "Approved" },
      { id: 2, name: "Ama Ofori", enrolled: "Jan 5, 2024", source: "Member Referral", attendance: { attended: 12, total: 12 }, approval: "Approved" },
      { id: 3, name: "Kofi Mensah", enrolled: "Jan 8, 2024", source: "Guest Invitation", attendance: { attended: 12, total: 12 }, approval: "Approved" },
      { id: 4, name: "Akosua Boateng", enrolled: "Jan 5, 2024", source: "Pre-Youth", attendance: { attended: 12, total: 12 }, approval: "Approved" },
      { id: 5, name: "Yaw Amoako", enrolled: "Jan 12, 2024", source: "Walk-in", attendance: { attended: 12, total: 12 }, approval: "Approved" },
      { id: 6, name: "Abena Darko", enrolled: "Jan 6, 2024", source: "Online Registration", attendance: { attended: 12, total: 12 }, approval: "Approved" },
      { id: 7, name: "Kwabena Nkrumah", enrolled: "Jan 5, 2024", source: "Member Referral", attendance: { attended: 12, total: 12 }, approval: "Approved" },
      { id: 8, name: "Efua Appiah", enrolled: "Jan 5, 2024", source: "Pre-Youth", attendance: { attended: 12, total: 12 }, approval: "Approved" },
      { id: 9, name: "Samuel Owusu", enrolled: "Jan 10, 2024", source: "Guest Invitation", attendance: { attended: 12, total: 12 }, approval: "Approved" },
      { id: 10, name: "Grace Agyeman", enrolled: "Jan 5, 2024", source: "Pre-Youth", attendance: { attended: 12, total: 12 }, approval: "Approved" },
    ],
    [],
  );

  const [participantsState, setParticipantsState] = useState(() => initialParticipants);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const stats = useMemo(() => {
    const total = participantsState.length;
    const pending = participantsState.filter((p) => p.approval === "Pending").length;
    const approved = participantsState.filter((p) => p.approval === "Approved").length;
    const failed = participantsState.filter((p) => p.approval === "Failed").length;
    const avgAttendance = Math.round(
      participantsState.reduce((s, p) => s + (p.attendance.attended / p.attendance.total) * 100, 0) / participantsState.length,
    );
    return { total, pending, approved, failed, avgAttendance };
  }, [participantsState]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return participantsState;
    return participantsState.filter((p) => p.name.toLowerCase().includes(q) || p.source.toLowerCase().includes(q));
  }, [participantsState, searchQuery]);

  const pendingCount = selectedIds.length > 0 ? selectedIds.length : filtered.filter((p) => p.approval === "Pending").length;

  function toggleSelect(id: number) {
    const p = participantsState.find((x) => x.id === id);
    if (!p || p.approval !== "Pending") return;
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function selectAllVisible() {
    const ids = filtered.filter((p) => p.approval === "Pending").map((p) => p.id);
    setSelectedIds(ids);
  }

  function clearSelection() {
    setSelectedIds([]);
  }

  function updateApprovalForIds(ids: number[], newStatus: string) {
    setParticipantsState((prev) => prev.map((p) => (ids.includes(p.id) ? { ...p, approval: newStatus } : p)));
  }

  function approveRow(id: number) {
    updateApprovalForIds([id], "Approved");
    setSelectedIds((prev) => prev.filter((x) => x !== id));
  }

  function failRow(id: number) {
    updateApprovalForIds([id], "Failed");
    setSelectedIds((prev) => prev.filter((x) => x !== id));
  }

  function approveAll() {
    const targetIds = selectedIds.length > 0 ? selectedIds : filtered.filter((p) => p.approval === "Pending").map((p) => p.id);
    if (targetIds.length === 0) return;
    updateApprovalForIds(targetIds, "Approved");
    clearSelection();
  }

  function failAndRollover() {
    const targetIds = selectedIds.length > 0 ? selectedIds : filtered.filter((p) => p.approval === "Pending").map((p) => p.id);
    if (targetIds.length === 0) return;
    updateApprovalForIds(targetIds, "Failed");
    clearSelection();
  }

  function exportCSV() {
    const rows = [
      ["id", "name", "enrolled", "source", "attended", "total", "approval"],
      ...filtered.map((p) => [p.id, p.name, p.enrolled, p.source, p.attendance.attended, p.attendance.total, p.approval]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `BCJAN2024_participants_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      <div>
        <button
          onClick={() => router.push('/dashboard/classes')}
          className="mb-2 text-sm text-muted inline-flex items-center gap-2 hover:text-sky-600 no-underline"
          aria-label="Back to Class Management"
        >
          ← Back to Class Management
        </button>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
              <Droplet className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-dark">BCJAN2024 <span className="ml-3 inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-sm text-blue-700">Completed</span></h1>
              <p className="mt-1 text-muted">Baptismal Class for January 2024 intake, preparing members for water baptism and church membership.</p>
              <div className="mt-2 flex items-center gap-4 text-sm text-muted">
                <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-muted" /> <span>January 2024</span></div>
                <div className="flex items-center gap-2"><Users className="h-4 w-4 text-muted" /> <span>50 / 50 Members</span></div>
                <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-muted" /> <span>Jan 5, 2024 - May 31, 2024</span></div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setIsEditBatchModalOpen(true)} className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-white px-4 text-sm font-medium text-dark">Edit Batch</button>
            <button className="inline-flex h-10 items-center gap-2 rounded-md bg-blue-600 px-4 text-sm font-medium text-white">Export Report</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <OverviewCard title="Total Participants" value={stats.total} subtitle="4 from Pre-Youth" icon={<Users className="h-7 w-7 text-primary" />} iconClass="bg-primary/10" />
        <OverviewCard title="Pending Approval" value={stats.pending} subtitle="Awaiting review" icon={<AlarmClock className="h-7 w-7 text-orange-600" />} iconClass="bg-orange-100" />
        <OverviewCard title="Approved" value={stats.approved} subtitle="Ready for ETS" icon={<Check className="h-7 w-7 text-green-600" />} iconClass="bg-green-100" />
        <OverviewCard title="Avg. Attendance" value={`${stats.avgAttendance}%`} subtitle="Excellent performance" icon={<Calendar className="h-7 w-7 text-sky-600" />} iconClass="bg-sky-100" />
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-4 text-lg font-semibold text-dark">Batch Leadership</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <Card className="rounded-lg border border-blue-100 bg-blue-50"><CardContent><div className="flex items-center gap-3"><div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">P</div><div><div className="text-sm text-muted">Class Coordinator</div><div className="text-base font-semibold text-dark">Pastor David Mensah</div><div className="text-xs text-muted mt-1">+233 24 123 4567 • david.mensah@bcm.org</div></div></div></CardContent></Card>
          <Card className="rounded-lg"><CardContent><div className="flex items-center gap-3"><div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">G</div><div><div className="text-sm text-muted">Assistant Coordinator</div><div className="text-base font-semibold text-dark">Elder Grace Owusu</div><div className="text-xs text-muted mt-1">+233 24 234 5678 • grace.owusu@bcm.org</div></div></div></CardContent></Card>
          <Card className="rounded-lg"><CardContent><div className="flex items-center gap-3"><div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">D</div><div><div className="text-sm text-muted">Assistant Coordinator</div><div className="text-base font-semibold text-dark">Deacon Michael Boateng</div><div className="text-xs text-muted mt-1">+233 24 345 6789 • michael.boateng@bcm.org</div></div></div></CardContent></Card>
        </div>

        <div className="mt-6 rounded-xl border border-border bg-[#F7FAFF] p-4">
          <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Award className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-base font-semibold text-dark">Approval Management</h4>
                  <p className="text-sm text-muted">{stats.pending} participants are awaiting approval review</p>
                </div>
              </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={approveAll}
                disabled={pendingCount === 0}
                className={`inline-flex h-10 items-center gap-2 rounded-md bg-green-600 px-4 text-sm font-medium text-white whitespace-nowrap ${pendingCount === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                Approve All ({pendingCount})
              </button>
              <button
                onClick={failAndRollover}
                disabled={pendingCount === 0}
                className={`inline-flex h-10 items-center gap-2 rounded-md border border-red-200 bg-white px-4 text-sm font-medium text-red-600 whitespace-nowrap ${pendingCount === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                Fail & Roll Over ({pendingCount})
              </button>
              <button onClick={exportCSV} className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-white px-4 text-sm font-medium text-dark whitespace-nowrap">Export CSV</button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-lg border border-green-100 bg-green-50 p-3">
              <div className="flex items-start gap-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-700">
                  <Check className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-semibold text-green-800">Approve Action</div>
                  <div className="text-sm text-green-700">Approved members automatically migrate to the next ETS Class batch</div>
                </div>
              </div>
            </div>
            <div className="rounded-lg border border-red-100 bg-red-50 p-3">
              <div className="flex items-start gap-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-700">
                  <RefreshCw className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-semibold text-red-800">Fail & Roll Over</div>
                  <div className="text-sm text-red-700">Failed members automatically move to BCAUG2024 for retake</div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-4 text-sm">
            <div className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-orange-500 inline-block" /> Pending: {stats.pending}</div>
            <div className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-green-500 inline-block" /> Approved: {stats.approved}</div>
            <div className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-red-500 inline-block" /> Failed: {stats.failed}</div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-white p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-dark">Participants ({stats.total})</h3>
          <div className="flex items-center gap-2">
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search participants..." className="h-10 rounded-lg border border-border px-3 text-sm" />
            <select className="h-10 rounded-lg border border-border px-3 text-sm"><option>All Status</option></select>
            <select className="h-10 rounded-lg border border-border px-3 text-sm"><option>All Sources</option><option>Pre-Youth</option><option>Member Referral</option><option>Guest Invitation</option><option>Walk-in</option><option>Online Registration</option></select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="text-left text-sm text-[#6B7A99]">
                <th className="px-4 py-3">
                  <input
                    type="checkbox"
                    onChange={(e) => (e.target.checked ? selectAllVisible() : clearSelection())}
                    checked={selectedIds.length > 0 && selectedIds.length === filtered.filter((p) => p.approval === 'Pending').length}
                  />
                </th>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Enrollment Source</th>
                <th className="px-4 py-3">Attendance</th>
                <th className="px-4 py-3">Approval Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const percent = Math.round((p.attendance.attended / p.attendance.total) * 100);
                const isSelected = selectedIds.includes(p.id);
                const initials = p.name.split(" ").map((n:any)=>n[0]).slice(0,2).join("").toUpperCase();
                return (
                  <tr key={p.id} className={`border-t border-border ${p.approval !== 'Pending' ? 'opacity-60' : ''}`}>
                    <td className="px-4 py-4">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(p.id)}
                        disabled={p.approval !== 'Pending'}
                        title={p.approval !== 'Pending' ? 'Only pending participants can be selected' : 'Select participant'}
                      />
                    </td>
                    <td className="px-4 py-4"><div className="flex items-center gap-3"><div className="h-10 w-10 flex-shrink-0 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold">{initials}</div><div><div className="font-semibold text-dark">{p.name}</div><div className="text-xs text-muted">Enrolled: {p.enrolled}</div></div></div></td>
                    <td className="px-4 py-4"> <span className="inline-block rounded-md bg-[#EEF2FF] px-3 py-1 text-xs text-primary">{p.source}</span></td>
                    <td className="px-4 py-4"><div className="w-48"><div className="text-xs text-muted">{p.attendance.attended}/{p.attendance.total}</div><div className="mt-1 h-2 w-full rounded-full bg-slate-100"><div style={{ width: `${percent}%` }} className={`h-2 rounded-full ${percent >= 80 ? 'bg-green-500' : percent >= 60 ? 'bg-orange-500' : 'bg-red-500'}`} /></div><div className="text-xs mt-1">{percent}%</div></div></td>
                    <td className="px-4 py-4"><span className={`inline-flex items-center gap-2 rounded-md px-3 py-1 text-sm ${p.approval === 'Approved' ? 'bg-green-50 text-green-700' : p.approval === 'Pending' ? 'bg-orange-50 text-orange-700' : 'bg-red-50 text-red-700'}`}>{p.approval}</span></td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2 justify-end relative">
                        {p.approval === 'Pending' ? (
                          <>
                            <div className="flex items-center gap-2">
                              <button onClick={() => approveRow(p.id)} className="inline-flex items-center gap-2 rounded-md bg-green-600 px-3 py-1 text-white text-sm">Approve</button>
                              <button onClick={() => failRow(p.id)} className="inline-flex items-center gap-2 rounded-md border border-red-200 px-3 py-1 text-red-600 text-sm">Fail</button>
                            </div>
                          </>
                        ) : (
                          <div className="text-sm text-muted">—</div>
                        )}

                        <div className="relative">
                          <button
                            className="ml-2 inline-flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-[#F7F9FC] hover:text-primary"
                            onClick={() => setOpenMenuId(openMenuId === p.id ? null : p.id)}
                            aria-haspopup="true"
                            aria-expanded={openMenuId === p.id}
                          >
                            <MoreVertical className="h-4 w-4" />
                          </button>

                          {openMenuId === p.id && (
                            <div ref={menuRef} className="absolute right-0 top-9 z-20 w-44 rounded-lg border border-border bg-white p-1 shadow-lg">
                              <button className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-dark transition-colors hover:bg-[#F7F9FC]">
                                <Eye className="h-4 w-4 text-primary" />
                                View Profile
                              </button>
                              <button className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-dark transition-colors hover:bg-[#F7F9FC]">
                                <SquarePen className="h-4 w-4 text-primary" />
                                Edit Member
                              </button>
                              <button className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-50">
                                <Trash2 className="h-4 w-4" />
                                Remove from Batch
                              </button>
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

      <EditBatchModal
        isOpen={isEditBatchModalOpen}
        onClose={() => setIsEditBatchModalOpen(false)}
        batchId="BCJAN2024"
        initialData={batchData}
        onSaveSuccess={() => {
          console.log("Batch updated successfully");
        }}
      />
    </div>
  );
}
