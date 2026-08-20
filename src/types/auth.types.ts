// src/types/auth.types.ts
//
// Auth contracts derived from the live BCM Swagger spec.
// The backend uses session cookies (withCredentials: true) for auth — there
// is NO access_token in the request/response shape. The frontend only
// stores the user payload (id, email, fullName, roles) for UI purposes.
//
// Re-exports the central types so existing imports keep working.

export type { AuthUser } from "@/stores/auth.store";

// Roles are free-form strings picked by the user on the login screen.
// The example in the Swagger is "Super Admin"; backend accepts any string.
export type UserRole = string;

/**
 * POST /auth/login — LoginDto
 * The backend requires email + password + role (chosen at login).
 */
export interface LoginCredentials {
  email: string;
  password: string;
  role: string;
}

/**
 * POST /auth/verify-otp — VerifyOtpDto
 * The backend requires email + otpCode + role.
 */
export interface VerifyOtpPayload {
  email: string;
  otpCode: string;
  role: string;
}
