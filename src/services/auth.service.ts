import { LoginCredentials, VerifyOtpPayload } from "@/types/auth.types";
import { api } from "@/lib/api";

export class AuthService {
  private static BASE_URL = "/auth";

  static async adminLogin(credentials: LoginCredentials) {
    const response = await api.post(`${this.BASE_URL}/login`, credentials);
    if (!response.success) {
      throw new Error(response.message || "Login failed");
    }
    return response;
  }

  static async verifyOtp(payload: VerifyOtpPayload) {
    const response = await api.post(`${this.BASE_URL}/verify-otp`, payload);
    if (!response.success) {
      throw new Error(response.message || "OTP verification failed");
    }
    return response;
  }

  static async logout(): Promise<void> {
    const response = await api.post(`${this.BASE_URL}/logout`);
    if (!response.success) {
      throw new Error(response.message || "Logout failed");
    }
  }
}