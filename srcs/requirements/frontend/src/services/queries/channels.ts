import { api } from "@/services/api-client";

type ChannelResponse = {
  id: string;
  serverId: string;
  type: "text" | "voice";
  name: string;
};

export const channelQueries = {
  byServer: (serverId: string) =>
    api.get<ChannelResponse[]>(`/channels?serverId=${serverId}`),
};
