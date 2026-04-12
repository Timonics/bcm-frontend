/**
 * useCommittees.ts
 *
 * Custom hook for managing committees/projects data.
 * Uses React Query for caching, loading states.
 * Handles filtering and data fetching.
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { CommitteeService } from "@/services/committee.service";
import type {
  Project,
  ProjectFilters,
  ProjectsStats,
  ProjectType,
  CommitteeLeader,
  CommitteeMember,
  ProjectHistory,
} from "@/types/committees.types";

export function useCommittees() {
  const queryClient = useQueryClient();

  // State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedYear, setSelectedYear] = useState("2025");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "Active" | "Completed" | "Planned"
  >("all");
  const [typeFilter, setTypeFilter] = useState<"all" | ProjectType>("all");
  const [showFilters, setShowFilters] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "detail" | "archive">(
    "list",
  );

  // Build filters object
  const filters: ProjectFilters = useMemo(() => {
    return {
      search: searchQuery || undefined,
      year: selectedYear,
      status: statusFilter,
      projectType: typeFilter,
    };
  }, [searchQuery, selectedYear, statusFilter, typeFilter]);

  // Fetch projects
  const {
    data: projects = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["committees", filters],
    queryFn: () => CommitteeService.getProjects(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch stats (derived from projects)
  const { data: stats, isLoading: isLoadingStats } = useQuery({
    queryKey: ["committees-stats", projects],
    queryFn: () => CommitteeService.getProjectStats(projects),
    enabled: projects.length > 0,
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: Partial<Project>) =>
      CommitteeService.createProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["committees"] });
      setIsCreateModalOpen(false);
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Project> }) =>
      CommitteeService.updateProject(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["committees"] });
      setIsEditModalOpen(false);
      setSelectedProject(null);
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => CommitteeService.deleteProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["committees"] });
      if (viewMode === "detail") {
        setViewMode("list");
        setSelectedProject(null);
      }
    },
  });

  // Stats with defaults
  const defaultStats: ProjectsStats = {
    activeProjects: 0,
    currentYearCommittees: 0,
    totalCommitteeMembers: 0,
    archivedProjects: 0,
  };

  return {
    // Data
    projects: projects,
    stats: stats || defaultStats,
    isLoading: isLoading || isLoadingStats,
    isError,
    error,

    // Filter state
    searchQuery,
    setSearchQuery,
    selectedYear,
    setSelectedYear,
    statusFilter,
    setStatusFilter,
    typeFilter,
    setTypeFilter,
    showFilters,
    setShowFilters,
    openMenuId,
    setOpenMenuId,

    // Modal state
    isCreateModalOpen,
    setIsCreateModalOpen,
    isEditModalOpen,
    setIsEditModalOpen,
    selectedProject,
    setSelectedProject,

    // View mode
    viewMode,
    setViewMode,

    // Actions
    createProject: createMutation.mutate,
    updateProject: updateMutation.mutate,
    deleteProject: deleteMutation.mutate,

    // Loading states
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}

/**
 * useProjectDetail
 * Hook for fetching a single project with its leadership, members, and history
 */
export function useProjectDetail(projectId: string | null) {
  const queryClient = useQueryClient();
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [selectedLeaderRole, setSelectedLeaderRole] = useState<string | null>(null);

  // Fetch project
  const {
    data: project,
    isLoading: isLoadingProject,
    isError: isProjectError,
  } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => CommitteeService.getProjectById(projectId!),
    enabled: !!projectId,
  });

  // Fetch history
  const {
    data: history = [],
    isLoading: isLoadingHistory,
  } = useQuery({
    queryKey: ["project-history", projectId],
    queryFn: () => CommitteeService.getProjectHistory(projectId!),
    enabled: !!projectId,
  });

  // Fetch leadership
  const {
    data: leadership = [],
    isLoading: isLoadingLeadership,
  } = useQuery({
    queryKey: ["project-leadership", projectId],
    queryFn: () => CommitteeService.getCommitteeLeadership(projectId!),
    enabled: !!projectId,
  });

  // Fetch members
  const {
    data: members = [],
    isLoading: isLoadingMembers,
  } = useQuery({
    queryKey: ["project-members", projectId],
    queryFn: () => CommitteeService.getCommitteeMembers(projectId!),
    enabled: !!projectId,
  });

  // Update project mutation
  const updateProjectMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Project> }) =>
      CommitteeService.updateProject(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      queryClient.invalidateQueries({ queryKey: ["committees"] });
    },
  });

  // Delete project mutation
  const deleteProjectMutation = useMutation({
    mutationFn: (id: string) => CommitteeService.deleteProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["committees"] });
    },
  });

  // Assign leadership mutation
  const assignLeadershipMutation = useMutation({
    mutationFn: (assignment: any) =>
      CommitteeService.assignLeadership(projectId!, assignment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project-leadership", projectId] });
    },
  });

  // Assign member mutation
  const assignMemberMutation = useMutation({
    mutationFn: (assignment: any) =>
      CommitteeService.assignMember(projectId!, assignment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project-members", projectId] });
      // Also update project committee size
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
    },
  });

  // Remove member mutation
  const removeMemberMutation = useMutation({
    mutationFn: (memberId: string) =>
      CommitteeService.removeMember(projectId!, memberId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project-members", projectId] });
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
    },
  });

  const isLoading = isLoadingProject || isLoadingHistory || isLoadingLeadership || isLoadingMembers;

  return {
    project,
    history,
    leadership,
    members,
    isLoading,
    isError: isProjectError,
    selectedMemberId,
    selectedLeaderRole,
    setSelectedMemberId,
    setSelectedLeaderRole,
    updateProject: updateProjectMutation.mutate,
    deleteProject: deleteProjectMutation.mutate,
    assignLeadership: assignLeadershipMutation.mutate,
    assignMember: assignMemberMutation.mutate,
    removeMember: removeMemberMutation.mutate,
    isUpdating: updateProjectMutation.isPending,
    isDeleting: deleteProjectMutation.isPending,
    isAssigning: assignLeadershipMutation.isPending,
    isAddingMember: assignMemberMutation.isPending,
    isRemovingMember: removeMemberMutation.isPending,
  };
}