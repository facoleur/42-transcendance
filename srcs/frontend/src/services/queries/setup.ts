import { api } from "@/services/api-client";
import { UserControlPanelSetup } from "@/types/user";

export const setupQueries = {
  get: () => api.get<UserControlPanelSetup>(`/setup/`),
  update: (setup: UserControlPanelSetup) =>
    api.put<UserControlPanelSetup>(`/setup/`, setup),
};
