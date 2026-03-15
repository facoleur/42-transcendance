import { api } from "@/services/api-client";
import { ServerMember } from "@/types/server";

export const memberQueries = {
  list: (serverId: string) => api.get<ServerMember[]>(`/servers/${serverId}/users`),
};
