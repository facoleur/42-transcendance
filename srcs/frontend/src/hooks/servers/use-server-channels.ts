"use client";

import { channelQueries } from "@/services/queries/channels";
import { queryKeys } from "@/services/query-keys";
import { TextChannel, VoiceChannel } from "@/types/server";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

function useServerChannels(serverId: string) {
  const query = useQuery({
    queryKey: queryKeys.channels.byServer(serverId),
    queryFn: () => channelQueries.byServer(serverId),
  });

  const textChannels: TextChannel[] = useMemo(
    () =>
      (query.data ?? [])
        .filter((c) => c.type === "text")
        .map((c) => ({
          id: c.id,
          serverId,
          type: "text" as const,
          name: c.name,
          users: [],
        })),
    [query.data],
  );

  const voiceChannels: VoiceChannel[] = useMemo(
    () =>
      (query.data ?? [])
        .filter((c) => c.type === "voice")
        .map((c) => ({
          id: c.id,
          serverId,
          type: "voice" as const,
          name: c.name,
          users: [],
        })),
    [query.data],
  );

  return {
    ...query,
    textChannels,
    voiceChannels,
  };
}

export default useServerChannels;
