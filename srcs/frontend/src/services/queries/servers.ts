import { api } from "@/services/api-client";
import {
  BaseServer,
  ServerWithChannels,
  ServerWithCount,
} from "@/types/server";

export const serverQueries = {
  list: () => api.get<BaseServer[]>(`/servers/`),
  detail: (serverId: string) =>
    api.get<ServerWithChannels>(`/servers/${serverId}`),
  discover: () => api.get<ServerWithCount[]>(`/servers/`),
  create: (data: { name: string; icon?: File }) => {
    const formData = new FormData();
    formData.append("name", data.name);
    if (data.icon) {
      formData.append("icon", data.icon);
    }

    return api.post(`/servers/`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },
};
