"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CommitteesService } from "@/services/committee.service";
import type {
  ApiProject,
  ProjectsQueryParams,
  ApiProjectStatus,
  ApiProjectType,
  UpdateProjectPayload,
} from "@/types/committees-api.types";
import type {
  Project,
  ProjectFilters,
  ProjectsStats,
} from "@/types/committees.types";

// ---------- Transform API Project -> UI Project ----------
const mapApiProjectToUIProject = (apiProject: ApiProject): Project => {
  // Map status: "active" -> "Active", "planned" -> "Planned", "completed" -> "Completed"
  let uiStatus: "Active" | "Planned" | "Completed" = "Planned";
  if (apiProject.status === "active") uiStatus = "Active";
  if (apiProject.status === "planned") uiStatus = "Planned";
  if (apiProject.status === "completed") uiStatus = "Completed";
  // "archived" is not shown in main list

  return {
    id: apiProject.id,
    projectName: apiProject.name,
    projectType: apiProject.projectType as any, // matches UI types
    year: apiProject.year,
    committeeSize: apiProject.committeeSize,
    status: uiStatus,
    startDate: apiProject.startDate,
    endDate: apiProject.endDate,
    description: apiProject.description,
    progress: apiProject.progressPercent,
  };
};

// ---------- Helper: Convert UI filters to API params ----------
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
  if (selectedYear !== "all") params.year = parseInt(selectedYear);
  if (statusFilter !== "all") {
    // Map UI status to API status
    if (statusFilter === "Active") params.status = "active";
    if (statusFilter === "Planned") params.status = "planned";
    if (statusFilter === "Completed") params.status = "completed";
  }
  if (typeFilter !== "all") params.projectType = typeFilter as ApiProjectType;
  return params;
};

export const committeeKeys = {
  all: ["committees"] as const,
  lists: () => [...committeeKeys.all, "list"] as const,
  list: (params: ProjectsQueryParams) =>
    [...committeeKeys.lists(), params] as const,
  details: () => [...committeeKeys.all, "detail"] as const,
  detail: (id: string) => [...committeeKeys.details(), id] as const,
  stats: () => [...committeeKeys.all, "stats"] as const,
};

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

  // Build API params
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

  // Query: list of projects
  const {
    data: projectsData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: committeeKeys.list(apiParams),
    queryFn: () => CommitteesService.getProjects(apiParams),
    staleTime: 5 * 60 * 1000,
  });

  // Query: stats
  const { data: statsData } = useQuery({
    queryKey: committeeKeys.stats(),
    queryFn: () => CommitteesService.getStats(),
    staleTime: 10 * 60 * 1000,
  });

  // Transform projects to UI format
  const projects: Project[] = useMemo(() => {
    if (!projectsData?.data) return [];
    return projectsData.data.map(mapApiProjectToUIProject);
  }, [projectsData]);

  const stats: ProjectsStats = {
    activeProjects: statsData?.activeProjects ?? 0,
    currentYearCommittees: statsData?.committeesThisYear ?? 0,
    totalCommitteeMembers: statsData?.totalCommitteeMembers ?? 0,
    archivedProjects: statsData?.archivedProjects ?? 0,
  };

  // Pagination info
  const totalItems = projectsData?.total ?? 0;
  const totalPages = projectsData?.totalPages ?? 1;

  // Mutations
  const createMutation = useMutation({
    mutationFn: (project: Project) => {
      // Convert UI project to API payload
      const payload = {
        name: project.projectName,
        projectType: project.projectType as ApiProjectType,
        year: project.year,
        description: project.description,
        startDate: project.startDate,
        endDate: project.endDate,
        status:
          project.status === "Active"
            ? "active"
            : ("planned" as ApiProjectStatus),
      };
      return CommitteesService.createProject(payload);
    },
    onSuccess: () => {
      toast.success("Project created");
      queryClient.invalidateQueries({ queryKey: committeeKeys.lists() });
      queryClient.invalidateQueries({ queryKey: committeeKeys.stats() });
      setIsCreateModalOpen(false);
    },
    onError: (error: any) =>
      toast.error(error?.message || "Failed to create project"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Project> }) => {
      const payload: UpdateProjectPayload = {};
      if (data.projectName !== undefined) payload.name = data.projectName;
      if (data.projectType !== undefined)
        payload.projectType = data.projectType as ApiProjectType;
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
              : "completed";
      }
      return CommitteesService.updateProject(id, payload);
    },
    onSuccess: () => {
      toast.success("Project updated");
      queryClient.invalidateQueries({ queryKey: committeeKeys.lists() });
      queryClient.invalidateQueries({ queryKey: committeeKeys.stats() });
      setIsEditModalOpen(false);
    },
    onError: (error: any) =>
      toast.error(error?.message || "Failed to update project"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => CommitteesService.deleteProject(id),
    onSuccess: () => {
      toast.success("Project archived/deleted");
      queryClient.invalidateQueries({ queryKey: committeeKeys.lists() });
      queryClient.invalidateQueries({ queryKey: committeeKeys.stats() });
      setIsEditModalOpen(false);
    },
    onError: (error: any) =>
      toast.error(error?.message || "Failed to delete project"),
  });

  const completeMutation = useMutation({
    mutationFn: (id: string) => CommitteesService.completeProject(id),
    onSuccess: () => {
      toast.success("Project marked as completed");
      queryClient.invalidateQueries({ queryKey: committeeKeys.lists() });
      queryClient.invalidateQueries({ queryKey: committeeKeys.stats() });
    },
    onError: (error: any) =>
      toast.error(error?.message || "Failed to mark as completed"),
  });

  // Wrapper functions for the UI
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

  // Reset page when filters change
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
    // Data
    projects,
    stats,
    isLoading,
    // Filters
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
    // UI State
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
    // Actions
    createProject,
    updateProject,
    deleteProject,
    completeProject,
    // Pagination (optional, you might need to wire up)
    currentPage,
    setPage: setCurrentPage,
    totalPages,
    totalItems,
  };
}
