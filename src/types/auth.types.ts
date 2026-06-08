// types/auth.types.ts
export interface LoginCredentials {
  email: string;
  password: string;
  role: string;               // "Super Admin" or other roles
}

export interface VerifyOtpPayload {
  email: string;
  otpCode: string;
  role: string;
}

export interface User {
  id?: string;
  email?: string;
  fullName?: string;
  role?: string;
}