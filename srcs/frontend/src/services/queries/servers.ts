import { api } from "@/services/api-client";
import {
  BaseServer,
  ServerWithChannels,
  ServerWithCount,
} from "@/types/server";

export const serverQueries = {
  list: () => api.get<BaseServer[]>(`/servers`),
  detail: (serverId: string) =>
    api.get<ServerWithChannels>(`/servers/${serverId}`),
  discover: () => api.get<ServerWithCount[]>(`/servers/`),
  create: ({ name }: { name: string }) =>
    api.post(
      `/servers`,
      { name },
      {
        headers: {
          "Content-Type": "application/json",
        },
      },
    ),
  rename: (serverId: string, name: string) =>
    api.patch(`/servers/${serverId}`, { name }),
  delete: (serverId: string) => api.delete(`/servers/${serverId}`),
};
