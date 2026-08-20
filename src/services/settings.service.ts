// services/settings.service.ts
// Live API: 7 GET + 7 PUT endpoints under /settings/{module}
// Source: docs/api/openapi.json
// The Swagger schemas are empty for these DTOs — the backend accepts
// arbitrary JSON. We pass through the raw response.

import { api } from "@/lib/api";
import type { SettingsModule, SettingsPayload } from "@/types/settings-api.types";

export class SettingsService {
  private static BASE_URL = "/settings";

  static async getSettings(module: SettingsModule): Promise<SettingsPayload> {
    const response = await api.get(`${this.BASE_URL}/${module}`);
    if (!response.success) {
      throw new Error(response.message || "Failed to fetch settings");
    }
    return (response.data as SettingsPayload) ?? {};
  }

  static async updateSettings(
    module: SettingsModule,
    payload: SettingsPayload,
  ): Promise<SettingsPayload> {
    const response = await api.put(`${this.BASE_URL}/${module}`, payload);
    if (!response.success) {
      throw new Error(response.message || "Failed to update settings");
    }
    return (response.data as SettingsPayload) ?? {};
  }
}
