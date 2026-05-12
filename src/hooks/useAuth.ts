"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AuthService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import type { LoginCredentials, OtpVerificationCredentials } from "@/types/auth.types";

export const authKeys = {
  all: ["auth"] as const,
  user: () => ["auth", "user"] as const,
};

export function useAuth() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const clearAccessToken = useAuthStore((state) => state.clearAccessToken);

  // LOGIN - Step 1: Send email, password, role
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
    onSuccess: (response, credentials) => {
      // Store email and role for OTP verification
      localStorage.setItem("pendingEmail", credentials.email);
      localStorage.setItem("pendingRole", credentials.role);
      
      toast.success("OTP code sent to your email. Please check your inbox.");
      router.push("/verify");
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      toast.error(error?.message || "Login failed. Please check your credentials.");
    },
  });

  // VERIFY OTP - Step 2: Send email, otp, role to get auth tokens
  const {
    mutate: verifyOtp,
    mutateAsync: verifyOtpAsync,
    isPending: isVerifyingOtp,
    error: verifyOtpError,
    isSuccess: isVerifyOtpSuccess,
  } = useMutation({
    mutationFn: async (credentials: OtpVerificationCredentials) => {
      const response = await AuthService.verifyOtp({
        email: credentials.email,
        otpCode: credentials.otpCode,
        role: "Super Admin",
      });
      if (!response.success) {
        throw new Error(response.message);
      }
      return response;
    },
    onSuccess: (response) => {
      const { user, accessToken } = response.data || {};

      // Store auth token in Zustand and cookie before redirecting to protected routes.
      if (accessToken) {
        setAccessToken(accessToken);
      }
      
      // Clear pending auth data
      localStorage.removeItem("pendingEmail");
      localStorage.removeItem("pendingRole");
      
      queryClient.setQueryData(authKeys.user(), user);
      toast.success(`Welcome back, ${user?.fullName || "Admin"}!`);

      // Redirect to dashboard
      router.push("/dashboard");
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      toast.error(error?.message || "OTP verification failed. Please try again.");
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
      clearAccessToken();
      localStorage.removeItem("pendingEmail");
      localStorage.removeItem("pendingRole");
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
    verifyOtp,
    verifyOtpAsync,
    isVerifyingOtp,
    verifyOtpError,
    isVerifyOtpSuccess,
    logout,
    logoutAsync,
    isLoggingOut,
    logoutError,
    isLogoutSuccess,
  };
}
