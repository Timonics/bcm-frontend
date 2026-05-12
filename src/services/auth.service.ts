import { LoginCredentials, OtpVerificationCredentials } from "@/types/auth.types";
import { api } from "@/lib/api";

export class AuthService {
  /**
   * adminLogin
   * Step 1 of login flow
   * Sends email, password, and role to backend
   * Backend sends OTP to email
   */
  static adminLogin(credentials: LoginCredentials) {
    return api.post("/auth/login", credentials);
  }

  /**
   * verifyOtp
   * Step 2 of login flow
   * Verifies the OTP code sent to email
   * Returns auth tokens and user data
   */
  static verifyOtp(credentials: OtpVerificationCredentials) {
    return api.post("/auth/verify-otp", credentials);
  }

  static async adminLogout(): Promise<void> {
    // TODO: Implement logout endpoint when backend is ready
    return;
  }
}
