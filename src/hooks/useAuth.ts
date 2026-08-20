"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Cookies from "js-cookie";
import { AuthService } from "@/services/auth.service";
import type {
  LoginCredentials,
  VerifyOtpPayload,
} from "@/types/auth.types";
import { useAuthStore } from "@/stores/auth.store";

const SESSION_COOKIE = "bcm_access_token"; // must match the cookie name in src/proxy.ts

export function useAuth() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const clearUser = useAuthStore((s) => s.clearUser);

  const isAuthenticated = !!user;

  // Login mutation — sends creds, backend emails OTP, frontend redirects to verify
  const {
    mutate: login,
    isPending: isLoggingIn,
    error: loginError,
  } = useMutation({
    mutationFn: (credentials: LoginCredentials) =>
      AuthService.adminLogin(credentials),
    onSuccess: (_, variables) => {
      toast.success("Verification code sent to your email");
      sessionStorage.setItem("otpEmail", variables.email);
      sessionStorage.setItem("otpRole", variables.role);
      router.push("/verify-otp");
    },
    onError: (error: any) => toast.error(error?.message || "Login failed"),
  });

  // Verify OTP — server returns the user, sets the session cookie
  const {
    mutate: verifyOtp,
    isPending: isVerifyingOtp,
    error: verifyOtpError,
  } = useMutation({
    mutationFn: (payload: VerifyOtpPayload) => AuthService.verifyOtp(payload),
    onSuccess: (authUser) => {
      setUser(authUser);
      // Mark the session in a presence cookie so the api.ts / 401-handler
      // can distinguish authenticated users from guests without reading JS state.
      // The actual auth is the backend's httpOnly cookie which we never touch.
      Cookies.set(SESSION_COOKIE, "1", { expires: 7, sameSite: "lax" });
      queryClient.setQueryData(["auth", "user"], authUser);
      toast.success("Logged in");
      sessionStorage.removeItem("otpEmail");
      sessionStorage.removeItem("otpRole");
      // Give the browser a tick to apply the Set-Cookie from the response.
      router.push("/welcome?fresh_login=1");
    },
    onError: (error: any) => toast.error(error?.message || "Invalid OTP"),
  });

  // Logout
  const {
    mutate: logout,
    isPending: isLoggingOut,
  } = useMutation({
    mutationFn: () => AuthService.logout(),
    onSuccess: () => {
      clearUser();
      Cookies.remove(SESSION_COOKIE);
      queryClient.clear();
      toast.success("Logged out");
      router.push("/login");
    },
    onError: () => {
      // Even if the backend call fails, clear local state so the user is signed out.
      clearUser();
      Cookies.remove(SESSION_COOKIE);
      queryClient.clear();
      router.push("/login");
    },
  });

  return {
    user,
    isAuthenticated,
    isLoadingUser: false,
    login,
    isLoggingIn,
    loginError,
    verifyOtp,
    isVerifyingOtp,
    verifyOtpError,
    logout,
    isLoggingOut,
  };
}
