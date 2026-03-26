import { api } from "@/services/api-client";
import { TextChannel, VoiceChannel } from "@/types/server";

export const channelQueries = {
  list: (serverId: string) =>
    api.get<TextChannel[] | VoiceChannel[]>(`/servers/${serverId}/channels`),
  create: (name: string, type: "text" | "voice", serverId: string) =>
    api.post<TextChannel | VoiceChannel>(`/servers/${serverId}/channels`, {
      name,
      type,
    }),
  rename: (channelId: string, data: { name: string }) =>
    api.patch<TextChannel>(`/channels/${channelId}`, data),
  delete: (channelId: string) => api.delete<void>(`/channels/${channelId}`),

  sendMessage: (recipientId: string, content: string) =>
    api.post(`/channels/${recipientId}/messages`, { text: content }),
};
