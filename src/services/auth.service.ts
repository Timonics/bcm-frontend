// services/auth.service.ts
// Live API: POST /auth/login, POST /auth/verify-otp
// Source: docs/api/openapi.json
//
// Auth model: the backend uses session cookies (withCredentials: true).
// /auth/login does not return a token — it returns a confirmation message.
// /auth/verify-otp returns the AuthUserDto after the OTP is consumed.
// The `api.ts` caller is already configured with `withCredentials: true`,
// so the session cookie set by the backend flows on every subsequent request.

import { api } from "@/lib/api";
import type { LoginCredentials, VerifyOtpPayload } from "@/types/auth.types";
import type { AuthUser } from "@/stores/auth.store";

export interface LoginResponse {
  message: string;
}

export class AuthService {
  private static BASE_URL = "/auth";

  /**
   * POST /auth/login — sends credentials, returns a confirmation message.
   * The backend then emails a 6-digit OTP.
   */
  static async adminLogin(credentials: LoginCredentials): Promise<LoginResponse> {
    const response = await api.post(`${this.BASE_URL}/login`, credentials);
    if (!response.success) {
      throw new Error(response.message || "Login failed");
    }
    return {
      message: (response.data as LoginResponse | undefined)?.message ?? "OK",
    };
  }

  /**
   * POST /auth/verify-otp — verifies the OTP and returns the user.
   * The backend sets a session cookie on success.
   */
  static async verifyOtp(payload: VerifyOtpPayload): Promise<AuthUser> {
    const response = await api.post(`${this.BASE_URL}/verify-otp`, payload);
    if (!response.success) {
      throw new Error(response.message || "OTP verification failed");
    }
    const user = response.data as AuthUser | undefined;
    if (!user || !user.id) {
      throw new Error("Verification succeeded but no user payload was returned");
    }
    return user;
  }

  /**
   * Logout — clears the local user; the backend's session cookie is
   * dropped by the browser when the response sets an expired Set-Cookie.
   * If the backend adds a real /auth/logout endpoint, switch to it here.
   */
  static async logout(): Promise<void> {
    // Try to clear backend cookie if a logout endpoint exists; otherwise
    // dropping the cookie is handled by the browser when the response
    // sets an expired Set-Cookie. Best-effort fire-and-forget.
    try {
      await api.post(`${this.BASE_URL}/logout`, undefined, { silent: true });
    } catch {
      /* ignore — logout is best-effort */
    }
  }
}
