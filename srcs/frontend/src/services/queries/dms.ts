import { api } from "@/services/api-client";
import { ChannelMessage } from "@/types/dm";

export const dmQueries = {
  list: () => api.get<ChannelMessage[]>(`/channels`),
  single: (userId: string) => api.get<{ id: string }>(`/channels/dm/${userId}`),
};
