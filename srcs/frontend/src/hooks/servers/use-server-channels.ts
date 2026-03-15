"use client";

import { channelQueries } from "@/services/queries/channels";
import { queryKeys } from "@/services/query-keys";
import { TextChannel, VoiceChannel } from "@/types/server";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

function useServerChannels(serverId: string) {
  const query = useQuery({
    queryKey: queryKeys.channels.byServer(serverId),
    queryFn: () => channelQueries.list(serverId),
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

  const voiceChannels: VoiceChannel[] = useMemo(() => {
    const fromApi = (query.data ?? [])
      .filter((c) => c.type === "voice")
      .map((c) => ({
        id: c.id,
        serverId,
        type: "voice" as const,
        name: c.name,
        users: [],
      }));

    // // if (fromApi.length === 0 && query.data !== undefined) {
    // return [
    //   {
    //     id: `${serverId}-general-voice`,
    //     serverId,
    //     type: "voice" as const,
    //     name: "General",
    //     users: [],
    //   },
    // ];
    // // }

    return fromApi;
  }, [query.data, serverId]);

  return {
    ...query,
    textChannels,
    voiceChannels,
  };
}

export default useServerChannels;
