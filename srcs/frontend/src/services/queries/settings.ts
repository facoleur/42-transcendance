import { api } from "@/services/api-client";
import { SettingSection } from "@/types/settings";

export const settingsQueries = {
  get: () => api.get<SettingSection>(`/settings/`),
};
