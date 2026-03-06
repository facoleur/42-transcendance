import { api } from "@/services/api-client";
import { ServerMember } from "@/types/server";

export const memberQueries = {
  list: () => api.get<ServerMember[]>(`/members/`),
};
