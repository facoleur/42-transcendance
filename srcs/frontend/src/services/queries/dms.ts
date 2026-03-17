import { api } from "@/services/api-client";
import { DirectMessage } from "@/types/dm";

export const dmQueries = {
  list: () => api.get<DirectMessage[]>(`/channels`),
};
