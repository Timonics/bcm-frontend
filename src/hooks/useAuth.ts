"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AuthService } from "@/services/auth.service";
import type {
  LoginCredentials,
  VerifyOtpPayload,
  User,
} from "@/types/auth.types";
import { useState } from "react";

// Synchronously read from localStorage on initial render
const getStoredUser = (): User | null => {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem("auth_user");
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
};

export function useAuth() {
  const queryClient = useQueryClient();
  const router = useRouter();

  // No useEffect – sync initialisation prevents redirect race
  const [user, setUser] = useState<User | null>(getStoredUser);
  const [isLoadingUser] = useState(false);

  const isAuthenticated = !!user;

  // Login mutation
  const {
    mutate: login,
    isPending: isLoggingIn,
    error: loginError,
  } = useMutation({
    mutationFn: (credentials: LoginCredentials) =>
      AuthService.adminLogin(credentials),
    onSuccess: (_, variables) => {
      toast.success("Verification code sent");
      sessionStorage.setItem("otpEmail", variables.email);
      sessionStorage.setItem("otpRole", variables.role);
      router.push("/verify-otp");
    },
    onError: (error: any) => toast.error(error?.message || "Login failed"),
  });

  // Verify OTP mutation
  const {
    mutate: verifyOtp,
    isPending: isVerifyingOtp,
    error: verifyOtpError,
  } = useMutation({
    mutationFn: (payload: VerifyOtpPayload) => AuthService.verifyOtp(payload),
    onSuccess: (response) => {
      const userData = response.data;
      if (userData) {
        setUser(userData);
        localStorage.setItem("auth_user", JSON.stringify(userData));
        const adminName = userData.fullName || userData.firstName || "Admin";
        localStorage.setItem("adminName", adminName);
        queryClient.setQueryData(["auth", "user"], userData);
      }
      toast.success("Logged in");
      sessionStorage.removeItem("otpEmail");
      sessionStorage.removeItem("otpRole");

      // ✅ Wait for the cookie to be ready (150ms is usually enough)
      setTimeout(() => router.push("/welcome?fresh_login=1"), 100);
    },
    onError: (error: any) => toast.error(error?.message || "Invalid OTP"),
  });

  // Logout
  const {
    mutate: logout,
    isPending: isLoggingOut,
    error: logoutError,
  } = useMutation({
    mutationFn: () => AuthService.logout(),
    onSuccess: () => {
      setUser(null);
      localStorage.removeItem("auth_user");
      localStorage.removeItem("adminName");
      queryClient.clear();
      toast.success("Logged out");
      router.push("/login");
    },
    onError: () => toast.error("Logout failed"),
  });

  return {
    user,
    isAuthenticated,
    isLoadingUser,
    login,
    isLoggingIn,
    loginError,
    verifyOtp,
    isVerifyingOtp,
    verifyOtpError,
    logout,
    isLoggingOut,
    logoutError,
  };
}
