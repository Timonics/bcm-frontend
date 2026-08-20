"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CommitteesService } from "@/services/committee.service";
import type {
  ApiProject,
  ApiProjectStatus,
  ApiProjectType,
  ProjectsQueryParams,
} from "@/types/committees-api.types";
import type {
  Project,
  ProjectFilters,
  ProjectsStats,
} from "@/types/committees.types";
import { queryKeys } from "@/lib/query-keys";

// ─── Helpers ────────────────────────────────────────────────────────────────
const mapApiProjectToUIProject = (apiProject: ApiProject): Project => {
  type UiStatus = "Active" | "Planned" | "Completed" | "Archived";
  const uiStatus: UiStatus =
    apiProject.status === "active"
      ? "Active"
      : apiProject.status === "planned"
        ? "Planned"
        : apiProject.status === "completed"
          ? "Completed"
          : "Archived";

  return {
    id: apiProject.id,
    projectName: apiProject.name,
    projectType: apiProject.projectType,
    year: apiProject.year,
    committeeSize: apiProject.committeeSize,
    status: uiStatus,
    startDate: apiProject.startDate,
    endDate: apiProject.endDate,
    description: apiProject.description,
    progress: apiProject.progressPercent,
    leadershipCount: apiProject.leadershipCount,
    leadershipAlerts: apiProject.leadershipAlerts,
  };
};

const filtersToApiParams = (
  search: string,
  selectedYear: string,
  statusFilter: string,
  typeFilter: string,
  page: number,
  limit: number,
): ProjectsQueryParams => {
  const params: ProjectsQueryParams = {
    search: search || undefined,
    page,
    limit,
  };
  if (selectedYear !== "all") params.year = parseInt(selectedYear, 10);
  if (statusFilter !== "all") {
    if (statusFilter === "Active") params.status = "active";
    if (statusFilter === "Planned") params.status = "planned";
    if (statusFilter === "Completed") params.status = "completed";
    if (statusFilter === "Archived") params.status = "archived";
  }
  if (typeFilter !== "all") params.projectType = typeFilter as ApiProjectType;
  return params;
};

// ─── Hook ──────────────────────────────────────────────────────────────────
export function useCommittees() {
  const queryClient = useQueryClient();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "archive">("list");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const apiParams = useMemo(
    () =>
      filtersToApiParams(
        searchQuery,
        selectedYear,
        statusFilter,
        typeFilter,
        currentPage,
        pageSize,
      ),
    [searchQuery, selectedYear, statusFilter, typeFilter, currentPage],
  );

  const {
    data: projectsData,
    isLoading,
  } = useQuery({
    queryKey: queryKeys.committees.list(
      apiParams as unknown as Record<string, unknown>,
    ),
    queryFn: () => CommitteesService.getProjects(apiParams),
  });

  const { data: statsData } = useQuery({
    queryKey: queryKeys.committees.overview(),
    queryFn: () => CommitteesService.getStats(),
  });

  const projects: Project[] = useMemo(() => {
    if (!projectsData) return [];
    return projectsData.map(mapApiProjectToUIProject);
  }, [projectsData]);

  // Client-side pagination (backend returns plain array)
  const totalItems = projects.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const pageItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return projects.slice(start, start + pageSize);
  }, [projects, currentPage, pageSize]);

  const stats: ProjectsStats = {
    activeProjects: statsData?.activeProjects ?? 0,
    currentYearCommittees: statsData?.committeesThisYear ?? 0,
    totalCommitteeMembers: statsData?.totalCommitteeMembers ?? 0,
    archivedProjects: statsData?.archivedProjects ?? 0,
  };

  // ─── Mutations ────────────────────────────────────────────────────────────
  const createMutation = useMutation({
    mutationFn: (project: Project) => {
      const payload = {
        name: project.projectName,
        projectType: project.projectType,
        year: project.year,
        description: project.description,
        startDate: project.startDate,
        endDate: project.endDate,
        status:
          project.status === "Active"
            ? ("active" as ApiProjectStatus)
            : project.status === "Planned"
              ? ("planned" as ApiProjectStatus)
              : project.status === "Completed"
                ? ("completed" as ApiProjectStatus)
                : ("archived" as ApiProjectStatus),
      };
      return CommitteesService.createProject(payload);
    },
    onSuccess: () => {
      toast.success("Project created");
      queryClient.invalidateQueries({ queryKey: queryKeys.committees.all() });
      setIsCreateModalOpen(false);
    },
    onError: (error: any) =>
      toast.error(error?.message || "Failed to create project"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Project> }) => {
      const payload: Record<string, unknown> = {};
      if (data.projectName !== undefined) payload.name = data.projectName;
      if (data.projectType !== undefined)
        payload.projectType = data.projectType;
      if (data.year !== undefined) payload.year = data.year;
      if (data.description !== undefined)
        payload.description = data.description;
      if (data.startDate !== undefined) payload.startDate = data.startDate;
      if (data.endDate !== undefined) payload.endDate = data.endDate;
      if (data.status !== undefined) {
        payload.status =
          data.status === "Active"
            ? "active"
            : data.status === "Planned"
              ? "planned"
              : data.status === "Completed"
                ? "completed"
                : "archived";
      }
      return CommitteesService.updateProject(id, payload as any);
    },
    onSuccess: () => {
      toast.success("Project updated");
      queryClient.invalidateQueries({ queryKey: queryKeys.committees.all() });
      setIsEditModalOpen(false);
    },
    onError: (error: any) =>
      toast.error(error?.message || "Failed to update project"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => CommitteesService.deleteProject(id),
    onSuccess: () => {
      toast.success("Project deleted");
      queryClient.invalidateQueries({ queryKey: queryKeys.committees.all() });
      setIsEditModalOpen(false);
    },
    onError: (error: any) =>
      toast.error(error?.message || "Failed to delete project"),
  });

  const completeMutation = useMutation({
    mutationFn: (id: string) => CommitteesService.completeProject(id),
    onSuccess: () => {
      toast.success("Project marked as completed");
      queryClient.invalidateQueries({ queryKey: queryKeys.committees.all() });
    },
    onError: (error: any) =>
      toast.error(error?.message || "Failed to mark as completed"),
  });

  // ─── Adapters ─────────────────────────────────────────────────────────────
  const createProject = (project: Project) => createMutation.mutate(project);
  const updateProject = ({
    id,
    data,
  }: {
    id: string;
    data: Partial<Project>;
  }) => updateMutation.mutate({ id, data });
  const deleteProject = (id: string) => deleteMutation.mutate(id);
  const completeProject = (id: string) => completeMutation.mutate(id);

  // ─── Filter setters that reset pagination ─────────────────────────────────
  const handleSetSearchQuery = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };
  const handleSetSelectedYear = (year: string) => {
    setSelectedYear(year);
    setCurrentPage(1);
  };
  const handleSetStatusFilter = (status: string) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };
  const handleSetTypeFilter = (type: string) => {
    setTypeFilter(type);
    setCurrentPage(1);
  };

  return {
    projects: pageItems,
    stats,
    isLoading,
    searchQuery,
    setSearchQuery: handleSetSearchQuery,
    selectedYear,
    setSelectedYear: handleSetSelectedYear,
    statusFilter,
    setStatusFilter: handleSetStatusFilter,
    typeFilter,
    setTypeFilter: handleSetTypeFilter,
    showFilters,
    setShowFilters,
    openMenuId,
    setOpenMenuId,
    isCreateModalOpen,
    setIsCreateModalOpen,
    isEditModalOpen,
    setIsEditModalOpen,
    selectedProject,
    setSelectedProject,
    viewMode,
    setViewMode,
    createProject,
    updateProject,
    deleteProject,
    completeProject,
    currentPage,
    setPage: setCurrentPage,
    totalPages,
    totalItems,
  };
}
