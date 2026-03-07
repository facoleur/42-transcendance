import { api } from "@/services/api-client";
import { TextChannel, VoiceChannel } from "@/types/server";

export const channelQueries = {
  byServer: (serverId: string) =>
    api.get<TextChannel[] | VoiceChannel[]>(`/servers/${serverId}/channels`),
};
