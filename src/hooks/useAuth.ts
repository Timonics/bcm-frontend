"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AuthService } from "@/services/auth.service";
import type { LoginCredentials } from "@/types/auth.types";

export const authKeys = {
  all: ["auth"] as const,
  user: () => ["auth", "user"] as const,
};

export function useAuth() {
  const queryClient = useQueryClient();
  const router = useRouter();

  // LOGIN
  const {
    mutate: login,
    mutateAsync: loginAsync,
    isPending: isLoggingIn,
    error: loginError,
    isSuccess: isLoginSuccess,
  } = useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const response = await AuthService.adminLogin(credentials);
      if (!response.success) {
        throw new Error(response.message);
      }
      return response;
    },
    onSuccess: (response) => {
      const { user } = response.data || {};
      if (user?.fullName) {
        localStorage.setItem("adminName", user.fullName);
      }
      queryClient.setQueryData(authKeys.user(), user);
      toast.success(`Welcome back, ${user?.fullName || "Admin"}!`);
      router.push("/dashboard/welcome");
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      toast.error(error?.message || "Login failed. Please check your credentials.");
    },
  });

  // LOGOUT
  const {
    mutate: logout,
    mutateAsync: logoutAsync,
    isPending: isLoggingOut,
    error: logoutError,
    isSuccess: isLogoutSuccess,
  } = useMutation({
    mutationFn: async () => true,
    onSuccess: () => {
      localStorage.removeItem("adminName");
      queryClient.clear();
      toast.success("Logged out successfully");
      router.push("/login");
    },
    onError: () => {
      toast.error("Logout failed. Please try again.");
    },
  });

  return {
    login,
    loginAsync,
    isLoggingIn,
    loginError,
    isLoginSuccess,
    logout,
    logoutAsync,
    isLoggingOut,
    logoutError,
    isLogoutSuccess,
  };
}
