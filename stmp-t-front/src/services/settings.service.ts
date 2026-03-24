import api from "@/lib/api";

export interface SystemSettings {
  requireDeviceBinding: boolean;
  requireAntiCheat: boolean;
  key: string;
}

export const settingsService = {
  getGlobalSettings: async (): Promise<SystemSettings> => {
    const { data } = await api.get<SystemSettings>("/settings/global");
    return data;
  },

  updateGlobalSettings: async (settings: Partial<SystemSettings>): Promise<SystemSettings> => {
    const { data } = await api.patch<SystemSettings>("/settings/global", settings);
    return data;
  },
};
