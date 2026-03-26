import { api } from "@/services/api-client";
import {
  BannedMember,
  BaseServer,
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
    api.post<BaseServer>(`/servers`, { name }),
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

  uploadLogo: (serverId: string, file: File) => {
    const form = new FormData();
    form.append("file", file);
    return fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/servers/${serverId}/logo`,
      {
        method: "PUT",
        credentials: "include",
        body: form,
      },
    ).then((r) => {
      if (!r.ok) throw r;
      return r.json() as Promise<{ logo: string }>;
    });
  },
};
