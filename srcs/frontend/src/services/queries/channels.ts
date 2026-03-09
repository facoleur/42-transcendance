import { api } from "@/services/api-client";
import { TextChannel, VoiceChannel } from "@/types/server";

export const channelQueries = {
  byServer: (serverId: string) =>
    api.get<TextChannel[] | VoiceChannel[]>(`/servers/${serverId}/channels`),
  create: (data: { name: string; type: "text" | "voice"; serverId: string }) =>
    api.post<TextChannel | VoiceChannel>(`/channels`, data),
  rename: (channelId: string, data: { name: string }) =>
    api.patch<TextChannel>(`/channels/${channelId}`, data),
  delete: (channelId: string) => api.delete<void>(`/channels/${channelId}`),
};
