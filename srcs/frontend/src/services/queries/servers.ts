import { api } from "@/services/api-client";
import {
  BannedMember,
  ServerWithChannels,
  ServerWithCount,
  UserServer,
} from "@/types/server";

export const serverQueries = {
  joined: () => api.get<UserServer[]>(`/users/me/servers`),
  detail: (serverId: string) =>
    api.get<ServerWithChannels>(`/servers/${serverId}`),
  discover: () => api.get<ServerWithCount[]>(`/servers`),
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
  join: (serverId: string) => api.post(`/servers/${serverId}/users`, null),
  leave: (serverId: string) => api.delete(`/servers/${serverId}/users/me`),
  kick: (serverId: string, targetUserId: string) =>
    api.delete(`/servers/${serverId}/users/${targetUserId}`),
  ban: (serverId: string, targetUserId: string) =>
    api.post(`/servers/${serverId}/bans`, { targetUserId }),
  listBans: (serverId: string) =>
    api.get<BannedMember[]>(`/servers/${serverId}/bans`),
  unban: (serverId: string, targetUserId: string) =>
    api.delete(`/servers/${serverId}/bans/${targetUserId}`),
};
