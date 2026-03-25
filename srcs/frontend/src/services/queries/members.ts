import { api } from "@/services/api-client";
import { ServerMember } from "@/types/server";

export const memberQueries = {
  list: (serverId: string) =>
    api.get<ServerMember[]>(`/servers/${serverId}/users`),
  promote: (serverId: string, targetUserId: string) =>
    api.patch<ServerMember>(`/servers/${serverId}/users/${targetUserId}`, {
      role: "admin",
    }),
};
