import { api } from "@/services/api-client";
import type { Message } from "@/types/messages";

export const messageQueries = {
  byChannel: (channelId: string) =>
    api.get<Message[]>(`/messages?channelId=${channelId}`),
  byDm: (recipientId: string) =>
    api.get<Message[]>(`/messages?recipientId=${recipientId}`),
};
