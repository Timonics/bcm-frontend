"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import {
  Award,
  BookOpen,
  Calendar,
  CircleCheck,
  CheckCircle,
  Church,
  CircleAlert,
  ClipboardCheck,
  Clock,
  Droplet,
  GraduationCap,
  Eye,
  EllipsisVertical,
  Music,
  Plus,
  SquarePen,
  Search,
  Sparkles,
  Archive,
  Target,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";

type ClassTab = "Pre-Youth Class" | "Baptismal Class" | "ETS Class";
type BatchStatus = "Not Started" | "In Progress" | "Completed";
type BatchTheme = "blue" | "green";

interface BatchCard {
  id: string;
  month: string;
  year: number;
  dateRange: string;
  enrolled: number;
  capacity: number;
  completionPercent: number;
  status: BatchStatus;
  leaders: number | null;
  graduated: number | null;
  theme: BatchTheme;
  leaderName?: string;
  attendanceLabel?: string;
  pendingApprovals?: number;
  bandEligible?: number;
  bandEligibleLabel?: string;
}

interface OverviewStats {
  activeBatches: number;
  membersInClasses: number;
  readyForGraduation: number;
  pendingApprovals: number;
}

const preYouthBatches: BatchCard[] = [
  {
    id: "PY-2025",
    month: "January",
    year: 2025,
    dateRange: "Jan 5, 2025 - Nov 30, 2025",
    enrolled: 64,
    capacity: 80,
    completionPercent: 35,
    status: "In Progress",
    leaders: null,
    graduated: null,
    theme: "blue",
    leaderName: "Sister Abena Kofi",
    attendanceLabel: "77% attendance",
  },
  {
    id: "PY-2024",
    month: "January",
    year: 2024,
    dateRange: "Jan 8, 2024 - Nov 25, 2024",
    enrolled: 58,
    capacity: 70,
    completionPercent: 100,
    status: "Completed",
    leaders: 2,
    graduated: 58,
    theme: "blue",
    leaderName: "Sister Ama Ofori",
    attendanceLabel: "91% attendance",
  },
];

const baptismalBatches: BatchCard[] = [
  {
    id: "BCJAN2026",
    month: "January",
    year: 2026,
    dateRange: "Jan 5, 2026 - May 31, 2026",
    enrolled: 0,
    capacity: 50,
    completionPercent: 0,
    status: "Not Started",
    leaders: null,
    graduated: null,
    theme: "blue",
  },
  {
    id: "BCJAN2025",
    month: "January",
    year: 2025,
    dateRange: "Jan 5, 2025 - May 31, 2025",
    enrolled: 48,
    capacity: 50,
    completionPercent: 100,
    status: "Completed",
    leaders: 3,
    graduated: 48,
    theme: "blue",
  },
  {
    id: "BCJAN2024",
    month: "January",
    year: 2024,
    dateRange: "Jan 5, 2024 - May 31, 2024",
    enrolled: 50,
    capacity: 50,
    completionPercent: 100,
    status: "Completed",
    leaders: 3,
    graduated: 50,
    theme: "blue",
  },
  {
    id: "BCAUG2025",
    month: "August",
    year: 2025,
    dateRange: "Aug 5, 2025 - Dec 31, 2025",
    enrolled: 42,
    capacity: 50,
    completionPercent: 65,
    status: "In Progress",
    leaders: 3,
    graduated: null,
    theme: "blue",
  },
  {
    id: "BCAUG2024",
    month: "August",
    year: 2024,
    dateRange: "Aug 1, 2024 - Dec 31, 2024",
    enrolled: 45,
    capacity: 50,
    completionPercent: 100,
    status: "Completed",
    leaders: 3,
    graduated: 45,
    theme: "blue",
  },
  {
    id: "BCAUG2023",
    month: "August",
    year: 2023,
    dateRange: "Aug 1, 2023 - Dec 31, 2023",
    enrolled: 38,
    capacity: 50,
    completionPercent: 100,
    status: "Completed",
    leaders: 3,
    graduated: 38,
    theme: "blue",
  },
];

const etsBatches: BatchCard[] = [
  {
    id: "ETSJAN2026",
    month: "January",
    year: 2026,
    dateRange: "Jan 5, 2026 - Jun 30, 2026",
    enrolled: 0,
    capacity: 60,
    completionPercent: 0,
    status: "Not Started",
    leaders: null,
    graduated: null,
    theme: "green",
    pendingApprovals: 0,
    bandEligible: 0,
    bandEligibleLabel: "None ready",
  },
  {
    id: "ETSJAN2025",
    month: "January",
    year: 2025,
    dateRange: "Jan 5, 2025 - Jun 30, 2025",
    enrolled: 55,
    capacity: 60,
    completionPercent: 100,
    status: "Completed",
    leaders: 4,
    graduated: 55,
    theme: "green",
    pendingApprovals: 0,
    bandEligible: 55,
    bandEligibleLabel: "100% ready",
  },
  {
    id: "ETSJAN2024",
    month: "January",
    year: 2024,
    dateRange: "Jan 5, 2024 - Jun 30, 2024",
    enrolled: 60,
    capacity: 60,
    completionPercent: 100,
    status: "Completed",
    leaders: 4,
    graduated: 60,
    theme: "green",
    pendingApprovals: 0,
    bandEligible: 60,
    bandEligibleLabel: "100% ready",
  },
  {
    id: "ETSAUG2025",
    month: "August",
    year: 2025,
    dateRange: "Aug 5, 2025 - Dec 31, 2025",
    enrolled: 52,
    capacity: 60,
    completionPercent: 72,
    status: "In Progress",
    leaders: 4,
    graduated: null,
    theme: "green",
    pendingApprovals: 0,
    bandEligible: 34,
    bandEligibleLabel: "65% ready",
  },
  {
    id: "ETSAUG2024",
    month: "August",
    year: 2024,
    dateRange: "Aug 1, 2024 - Jan 31, 2025",
    enrolled: 48,
    capacity: 60,
    completionPercent: 100,
    status: "Completed",
    leaders: 4,
    graduated: 48,
    theme: "green",
    pendingApprovals: 0,
    bandEligible: 48,
    bandEligibleLabel: "100% ready",
  },
  {
    id: "ETSAUG2023",
    month: "August",
    year: 2023,
    dateRange: "Aug 1, 2023 - Jan 31, 2024",
    enrolled: 42,
    capacity: 60,
    completionPercent: 100,
    status: "Completed",
    leaders: 4,
    graduated: 42,
    theme: "green",
    pendingApprovals: 0,
    bandEligible: 42,
    bandEligibleLabel: "100% ready",
  },
];

const preYouthOverview: OverviewStats = {
  activeBatches: 2,
  membersInClasses: 122,
  readyForGraduation: 58,
  pendingApprovals: 3,
};

const baptismalOverview: OverviewStats = {
  activeBatches: 2,
  membersInClasses: 223,
  readyForGraduation: 138,
  pendingApprovals: 7,
};

const etsOverview: OverviewStats = {
  activeBatches: 2,
  membersInClasses: 275,
  readyForGraduation: 0,
  pendingApprovals: 5,
};

function formatCount(count: number) {
  return count === 1 ? "1 Batch" : `${count} Batches`;
}

function StatCard({
  label,
  value,
  subtitle,
  icon,
  iconBg,
  subtitleIcon,
}: {
  label: string;
  value: number | string;
  subtitle: string;
  icon: ReactNode;
  iconBg: string;
  subtitleIcon?: ReactNode;
}) {
  return (
    <Card className="rounded-xl border border-border shadow-sm ring-0 transition-shadow hover:shadow-md">
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="mb-1 text-sm text-muted">{label}</p>
            <p className="text-2xl font-semibold text-dark">{value}</p>
            <p className="mt-2 inline-flex items-center gap-1 text-xs text-muted">
              {subtitleIcon}
              <span>{subtitle}</span>
            </p>
          </div>
          <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconBg}`}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function StatusPill({ status }: { status: BatchStatus }) {
  const classes =
    status === "Completed"
      ? "border-green-200 bg-green-50 text-green-700"
      : status === "In Progress"
        ? "border-blue-200 bg-blue-50 text-blue-700"
        : "border-border bg-muted text-muted-foreground";

  const icon =
    status === "Completed" ? (
      <CheckCircle className="h-3 w-3" />
    ) : status === "In Progress" ? (
      <Clock className="h-3 w-3" />
    ) : (
      <Calendar className="h-3 w-3" />
    );

  return (
    <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${classes}`}>
      {icon}
      {status}
    </span>
  );
}

function BatchCardView({
  batch,
  onView,
}: {
  batch: BatchCard;
  onView: (batch: BatchCard) => void;
}) {
  const [isActionsOpen, setIsActionsOpen] = useState(false);
  const isPreYouth = batch.id.startsWith("PY-");
  const enrolledPercent = Math.min((batch.enrolled / batch.capacity) * 100, 100);
  const readinessLabel =
    batch.completionPercent >= 80
      ? "High Readiness"
      : batch.completionPercent >= 50
        ? "Moderate Readiness"
        : "Low Readiness";

  const handleViewBatch = () => {
    setIsActionsOpen(false);
    onView(batch);
  };

  const handleEditBatch = () => {
    setIsActionsOpen(false);
    alert(`${batch.id} edit flow is not wired yet.`);
  };

  const handleArchiveBatch = () => {
    setIsActionsOpen(false);
    alert(`${batch.id} archive flow is not wired yet.`);
  };

  return (
    <Card className="rounded-xl border border-border shadow-sm ring-0 transition-all hover:border-primary/30 hover:shadow-md">
      <CardContent className="p-3">
        <div className="space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-start gap-2.5">
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${batch.theme === "blue" ? "bg-blue-50" : "bg-green-50"}`}>
                {batch.theme === "blue" ? (
                  <Droplet className="h-4.5 w-4.5 text-blue-600" />
                ) : (
                  <BookOpen className="h-4.5 w-4.5 text-green-600" />
                )}
              </div>
              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-[1.1rem] font-semibold leading-tight text-dark">{batch.id}</h3>
                  <span className="inline-flex items-center gap-1 rounded-md border border-purple-200 bg-purple-50 px-2 py-0.5 text-xs font-medium text-purple-700">
                    <Sparkles className="h-3 w-3 text-purple-600" />
                    Auto-Created
                  </span>
                  {isPreYouth && (
                    <>
                      <span className="inline-flex items-center gap-1 rounded-md border border-green-200 bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                        <CheckCircle className="h-3 w-3" />
                        {batch.status === "Completed" ? "Completed" : "Active"}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                        <Calendar className="h-3 w-3" />
                        {batch.year}
                      </span>
                    </>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{batch.month} {batch.year}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{batch.dateRange}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setIsActionsOpen((prev) => !prev)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-muted hover:text-dark"
              >
                <EllipsisVertical className="h-4 w-4" />
              </button>

              {isActionsOpen && (
                <div className="absolute right-0 top-9 z-20 w-44 rounded-lg border border-border bg-white p-1 shadow-lg">
                  <button
                    type="button"
                    onClick={handleViewBatch}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-dark transition-colors hover:bg-[#F7F9FC]"
                  >
                    <Eye className="h-4 w-4 text-primary" />
                    View Batch
                  </button>
                  <button
                    type="button"
                    onClick={handleEditBatch}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-dark transition-colors hover:bg-[#F7F9FC]"
                  >
                    <SquarePen className="h-4 w-4 text-primary" />
                    Edit Batch
                  </button>
                  <button
                    type="button"
                    onClick={handleArchiveBatch}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-50"
                  >
                    <Archive className="h-4 w-4" />
                    Archive Batch
                  </button>
                </div>
              )}
            </div>
          </div>

          {isPreYouth && (
            <div className="xl:flex xl:items-stretch xl:gap-3">
              <div className="min-w-0 flex-1">
                <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-lg border border-border bg-[#F7F9FC] p-2">
                    <p className="inline-flex items-center gap-1 text-xs text-muted"><Users className="h-3.5 w-3.5 text-blue-600" /> Members</p>
                    <p className="text-[1.75rem] font-semibold leading-none text-dark">{batch.enrolled}</p>
                    <p className="text-xs text-muted">of {batch.capacity}</p>
                  </div>
                  <div className="rounded-lg border border-border bg-[#F7F9FC] p-2">
                    <p className="inline-flex items-center gap-1 text-xs text-muted"><UserCheck className="h-3.5 w-3.5" /> Leadership</p>
                    <p className={`mt-1 flex items-center gap-1.5 text-lg font-semibold leading-tight ${batch.leaders ? "text-green-700" : "text-orange-700"}`}>
                      {batch.leaders ? <CircleCheck className="h-4 w-4" /> : <CircleAlert className="h-4 w-4" />}
                      <span>{batch.leaders ? "Assigned" : "Pending"}</span>
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-[#F7F9FC] p-2">
                    <p className="inline-flex items-center gap-1 text-xs text-muted"><Award className="h-3.5 w-3.5" /> Ready to Graduate</p>
                    <p className="text-[1.75rem] font-semibold leading-none text-dark">{batch.graduated ?? Math.round(batch.enrolled * 0.19)}</p>
                    <p className="text-xs text-muted">{Math.round((batch.graduated ?? Math.round(batch.enrolled * 0.19)) / Math.max(batch.enrolled, 1) * 100)}% ready</p>
                  </div>
                  <div className="rounded-lg border border-border bg-[#F7F9FC] p-2">
                    <p className="inline-flex items-center gap-1 text-xs text-muted"><Target className="h-3.5 w-3.5" /> Completion</p>
                    <p className="text-[1.75rem] font-semibold leading-none text-dark">{batch.completionPercent}%</p>
                    <div className="mt-1 h-1.5 w-full rounded-full bg-muted/60">
                      <div className="h-1.5 rounded-full bg-green-500" style={{ width: `${batch.completionPercent}%` }} />
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 border-t border-border pt-2.5">
                  <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
                    <span className="inline-flex items-center gap-1"><Calendar className="h-4 w-4" /> {batch.dateRange.replace(" - ", " -> ")}</span>
                    <span className="inline-flex items-center gap-1"><UserCheck className="h-4 w-4" /> {batch.leaderName ?? "Unassigned"}</span>
                    <span className="inline-flex items-center gap-1"><TrendingUp className="h-4 w-4" /> {batch.attendanceLabel ?? "0% attendance"}</span>
                  </div>
                </div>
              </div>

              <div className="mt-2 flex flex-col gap-2 xl:mt-0 xl:w-55 xl:shrink-0">
                <div className="rounded-lg border border-dashed border-border bg-background p-2 text-center">
                  <div className="mb-2 flex justify-center">
                    <span className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${readinessLabel === "Low Readiness" ? "bg-red-100 text-red-600" : readinessLabel === "Moderate Readiness" ? "bg-orange-100 text-orange-600" : "bg-green-100 text-green-600"}`}>
                      {readinessLabel === "Low Readiness" ? <CircleAlert className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
                    </span>
                  </div>
                  <p className="text-xs text-muted">Readiness Status</p>
                  <span className={`mt-1 inline-block rounded-md px-2 py-0.5 text-xs font-medium ${readinessLabel === "Low Readiness" ? "bg-red-50 text-red-600" : readinessLabel === "Moderate Readiness" ? "bg-orange-50 text-orange-600" : "bg-green-50 text-green-600"}`}>
                    {readinessLabel}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onView(batch)}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-white transition-colors hover:bg-primary/90"
                >
                  <Eye className="h-4 w-4" />
                  View Details
                </button>
              </div>
            </div>
          )}

          {!isPreYouth && (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-primary" />
                  <h4 className="text-sm font-medium text-dark">Members Enrolled</h4>
                </div>
                <span className="text-xs text-muted">{batch.enrolled} / {batch.capacity}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-muted/50">
                <div className="h-2 rounded-full bg-orange-500" style={{ width: `${enrolledPercent}%` }} />
              </div>
            </div>
          )}

          {batch.pendingApprovals !== undefined && batch.bandEligible !== undefined && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-orange-200 bg-orange-50 p-3">
                <div className="mb-1 flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-orange-600" />
                  <span className="text-sm font-medium text-orange-900">Pending Approvals</span>
                </div>
                <p className="text-2xl font-semibold text-orange-700">{batch.pendingApprovals}</p>
                <p className="mt-1 text-xs text-orange-600">{batch.pendingApprovals === 0 ? "All processed" : "Awaiting review"}</p>
              </div>
              <div className="rounded-lg border border-teal-200 bg-teal-50 p-3">
                <div className="mb-1 flex items-center gap-2">
                  <Music className="h-4 w-4 text-teal-600" />
                  <span className="text-sm font-medium text-teal-900">Band Eligible</span>
                </div>
                <p className="text-2xl font-semibold text-teal-700">{batch.bandEligible}</p>
                <p className="mt-1 text-xs text-teal-600">{batch.bandEligibleLabel}</p>
              </div>
            </div>
          )}

          {!isPreYouth && (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <h4 className="text-sm font-medium text-dark">Completion Progress</h4>
                </div>
                <span className="text-xs text-muted">{batch.completionPercent}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-muted/50">
                <div className="h-2 rounded-full bg-green-500" style={{ width: `${batch.completionPercent}%` }} />
              </div>
            </div>
          )}

          {!isPreYouth && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill status={batch.status} />
              {batch.leaders === null ? (
                <span className="inline-flex items-center gap-1 rounded-md border border-orange-200 bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-700">
                  <CircleAlert className="h-3 w-3" />
                  No Leadership
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-md border border-green-200 bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                  <UserCheck className="h-3 w-3" />
                  {batch.leaders} Leaders
                </span>
              )}
              {batch.graduated !== null && (
                <span className="inline-flex items-center gap-1 rounded-md border border-purple-200 bg-purple-50 px-2 py-0.5 text-xs font-medium text-purple-700">
                  <Award className="h-3 w-3" />
                  {batch.graduated} Graduated
                </span>
              )}
              {batch.leaderName && (
                <span className="text-sm text-muted">
                  <UserCheck className="mr-1 inline h-4 w-4 align-[-2px]" />
                  {batch.leaderName}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => onView(batch)}
              className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary/90"
            >
              <Eye className="h-4 w-4" />
              View Details
            </button>
          </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function SectionHeader({
  title,
  subtitle,
  count,
  icon,
  accent = "blue",
}: {
  title: string;
  subtitle: string;
  count: number;
  icon: ReactNode;
  accent?: "blue" | "green";
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${accent === "blue" ? "bg-blue-100" : "bg-green-100"}`}>
          {icon}
        </div>
        <div>
          <h2 className="text-lg font-semibold text-dark">{title}</h2>
          <p className="text-sm text-muted">{subtitle}</p>
        </div>
      </div>
      <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-sm font-medium ${accent === "blue" ? "border-blue-200 bg-blue-50 text-blue-700" : "border-green-200 bg-green-50 text-green-700"}`}>
        {formatCount(count)}
      </span>
    </div>
  );
}

export default function ClassesPage() {
  const [activeTab, setActiveTab] = useState<ClassTab>("Pre-Youth Class");
  const [baptismalSearch, setBaptismalSearch] = useState("");
  const [baptismalYear, setBaptismalYear] = useState("all");
  const [etsSearch, setEtsSearch] = useState("");
  const [etsYear, setEtsYear] = useState("all");

  const baptismalFiltered = useMemo(() => {
    const query = baptismalSearch.trim().toLowerCase();
    return baptismalBatches.filter((batch) => {
      const matchesSearch =
        !query ||
        batch.id.toLowerCase().includes(query) ||
        batch.month.toLowerCase().includes(query);
      const matchesYear = baptismalYear === "all" || String(batch.year) === baptismalYear;
      return matchesSearch && matchesYear;
    });
  }, [baptismalSearch, baptismalYear]);

  const etsFiltered = useMemo(() => {
    const query = etsSearch.trim().toLowerCase();
    return etsBatches.filter((batch) => {
      const matchesSearch =
        !query ||
        batch.id.toLowerCase().includes(query) ||
        batch.month.toLowerCase().includes(query);
      const matchesYear = etsYear === "all" || String(batch.year) === etsYear;
      return matchesSearch && matchesYear;
    });
  }, [etsSearch, etsYear]);

  const router = useRouter();

  const handleViewBatch = (batch: BatchCard) => {
    const id = batch.id.toLowerCase();
    router.push(`/dashboard/classes/${id}`);
  };

  const currentOverview =
    activeTab === "Pre-Youth Class"
      ? preYouthOverview
      : activeTab === "Baptismal Class"
        ? baptismalOverview
        : etsOverview;

  const januaryBaptismal = baptismalFiltered.filter((batch) => batch.month === "January");
  const augustBaptismal = baptismalFiltered.filter((batch) => batch.month === "August");
  const januaryEts = etsFiltered.filter((batch) => batch.month === "January");
  const augustEts = etsFiltered.filter((batch) => batch.month === "August");
  const preYouthSorted = [...preYouthBatches].sort((a, b) => b.year - a.year);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <GraduationCap className="h-7 w-7 text-primary" />
          </div>
          <div>
            <h1 className="mb-1 text-2xl font-semibold text-dark">Class Management</h1>
            <p className="max-w-2xl text-muted">Member training and integration lifecycle for Pre-Youth, Baptismal, and ETS classes.</p>
          </div>
        </div>

        {activeTab !== "Pre-Youth Class" && (
          <button
            type="button"
            onClick={() => alert("Create batch flow coming soon.")}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Create Batch
          </button>
        )}
      </div>

      <div className="inline-flex max-w-full overflow-x-auto border-b border-border bg-transparent">
        {(["Pre-Youth Class", "Baptismal Class", "ETS Class"] as const).map((tab) => {
          const isActive = activeTab === tab;

          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`relative flex items-center gap-2 whitespace-nowrap px-4 py-2 text-sm font-medium transition-colors ${isActive ? "text-primary" : "text-[#5F6F8B] hover:text-dark"}`}
            >
              {tab === "Pre-Youth Class" && <Users className="h-4 w-4" />}
              {tab === "Baptismal Class" && <BookOpen className="h-4 w-4" />}
              {tab === "ETS Class" && <Church className="h-4 w-4" />}
              {tab}
              {isActive && <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-primary" />}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active Batches"
          value={currentOverview.activeBatches}
          subtitle="Currently running"
          icon={<CheckCircle className="h-6 w-6 text-green-600" />}
          iconBg="bg-green-50"
          subtitleIcon={<TrendingUp className="h-3.5 w-3.5 text-green-600" />}
        />
        <StatCard
          label="Members in Class"
          value={currentOverview.membersInClasses}
          subtitle="Active enrolment"
          icon={<Users className="h-6 w-6 text-blue-600" />}
          iconBg="bg-blue-50"
          subtitleIcon={<Users className="h-3.5 w-3.5 text-blue-600" />}
        />
        <StatCard
          label="Ready for Graduation"
          value={currentOverview.readyForGraduation}
          subtitle="Completed requirements"
          icon={<Award className="h-6 w-6 text-purple-600" />}
          iconBg="bg-purple-50"
          subtitleIcon={<Award className="h-3.5 w-3.5 text-purple-600" />}
        />
        <StatCard
          label="Pending Approvals"
          value={currentOverview.pendingApprovals}
          subtitle="Awaiting review"
          icon={<Clock className="h-6 w-6 text-orange-600" />}
          iconBg="bg-orange-50"
          subtitleIcon={<Clock className="h-3.5 w-3.5 text-orange-600" />}
        />
      </div>

      {activeTab === "Pre-Youth Class" && (
        <>
          <Card className="rounded-lg border border-blue-200 bg-blue-50 shadow-sm ring-0">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100">
                  <CircleAlert className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h2 className="mb-1 text-sm font-semibold text-blue-900">Automatic Batch Creation</h2>
                  <p className="text-sm text-blue-700">Pre-Youth Class batches are created annually. Use this page to review progress, leadership, and graduation readiness.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div>
            <SectionHeader
              title="Pre-Youth Class Batches"
              subtitle="Annual batches with leadership and readiness tracking"
              count={preYouthBatches.length}
              icon={<Users className="h-5 w-5 text-blue-600" />}
            />

            <div className="space-y-4">
              {preYouthSorted.map((batch) => (
                <div key={batch.id} className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-6 w-6 text-primary" />
                      <h3 className="text-xl font-semibold text-dark">{batch.year}</h3>
                    </div>
                    <div className="h-px flex-1 bg-border" />
                    <span className="text-sm text-muted">1 Batch</span>
                  </div>
                  <BatchCardView batch={batch} onView={handleViewBatch} />
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {activeTab === "Baptismal Class" && (
        <>
          <Card className="rounded-lg border border-blue-200 bg-blue-50 shadow-sm ring-0">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100">
                  <CircleAlert className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h2 className="mb-1 text-sm font-semibold text-blue-900">System-Managed Batches</h2>
                  <p className="text-sm text-blue-700">Baptismal Class batches are automatically created for January and August intake periods.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-sm md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" />
              <input
                type="text"
                value={baptismalSearch}
                onChange={(event) => setBaptismalSearch(event.target.value)}
                placeholder="Search batches by ID or month..."
                className="w-full rounded-lg border border-border bg-background py-2 pl-10 pr-4 text-sm outline-none transition-colors focus:border-primary"
              />
            </div>
            <select
              value={baptismalYear}
              onChange={(event) => setBaptismalYear(event.target.value)}
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none transition-colors focus:border-primary"
            >
              <option value="all">All Years</option>
              <option value="2026">2026</option>
              <option value="2025">2025</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
            </select>
          </div>

          <div>
            <SectionHeader
              title="January Batches"
              subtitle="First semester intake (January - May)"
              count={januaryBaptismal.length}
              icon={<Calendar className="h-5 w-5 text-blue-600" />}
            />
            <div className="grid grid-cols-1 gap-4">
              {januaryBaptismal.map((batch) => (
                <BatchCardView key={batch.id} batch={batch} onView={handleViewBatch} />
              ))}
            </div>
          </div>

          <div>
            <SectionHeader
              title="August Batches"
              subtitle="Second semester intake (August - December)"
              count={augustBaptismal.length}
              icon={<Calendar className="h-5 w-5 text-blue-600" />}
            />
            <div className="grid grid-cols-1 gap-4">
              {augustBaptismal.map((batch) => (
                <BatchCardView key={batch.id} batch={batch} onView={handleViewBatch} />
              ))}
            </div>
          </div>
        </>
      )}

      {activeTab === "ETS Class" && (
        <>
          <Card className="rounded-lg border border-green-200 bg-green-50 shadow-sm ring-0">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-100">
                  <CircleAlert className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <h2 className="mb-1 text-sm font-semibold text-green-900">System-Managed Batches</h2>
                  <p className="text-sm text-green-700">ETS Class batches are automatically created for January and August intake periods. Track band eligibility and approval status for each batch.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-sm md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" />
              <input
                type="text"
                value={etsSearch}
                onChange={(event) => setEtsSearch(event.target.value)}
                placeholder="Search batches by ID or month..."
                className="w-full rounded-lg border border-border bg-background py-2 pl-10 pr-4 text-sm outline-none transition-colors focus:border-primary"
              />
            </div>
            <select
              value={etsYear}
              onChange={(event) => setEtsYear(event.target.value)}
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none transition-colors focus:border-primary"
            >
              <option value="all">All Years</option>
              <option value="2026">2026</option>
              <option value="2025">2025</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
            </select>
          </div>

          <div>
            <SectionHeader
              title="January Batches"
              subtitle="First semester intake (January - June)"
              count={januaryEts.length}
              icon={<Calendar className="h-5 w-5 text-green-600" />}
              accent="green"
            />
            <div className="grid grid-cols-1 gap-4">
              {januaryEts.map((batch) => (
                <BatchCardView key={batch.id} batch={batch} onView={handleViewBatch} />
              ))}
            </div>
          </div>

          <div>
            <SectionHeader
              title="August Batches"
              subtitle="Second semester intake (August - December)"
              count={augustEts.length}
              icon={<Calendar className="h-5 w-5 text-green-600" />}
              accent="green"
            />
            <div className="grid grid-cols-1 gap-4">
              {augustEts.map((batch) => (
                <BatchCardView key={batch.id} batch={batch} onView={handleViewBatch} />
              ))}
            </div>
          </div>
        </>
      )}

    </div>
  );
}