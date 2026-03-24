import { LoginCredentials } from "@/types/auth.types";
import { api } from "@/lib/api";

export class AuthService {
  private static BASE_URL = "your backend/api/auth"; // Update with your actual backend URL

  static adminLogin(credentials: LoginCredentials) {
    return api.post(`${this.BASE_URL}/login`, credentials);
  }

  static async adminLogout(): Promise<void> {
    // Placeholder for backend team
    return;
  }
}
