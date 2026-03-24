import { LoginCredentials } from "@/types/auth.types";
import { api } from "@/lib/api";

export class AuthService {
  private static BASE_URL = "/auth";

  static adminLogin(credentials: LoginCredentials) {
    return api.post(`${this.BASE_URL}/login`, credentials);
  }

  static async adminLogout(): Promise<void> {
    // Placeholder for backend team
    return;
  }
}
