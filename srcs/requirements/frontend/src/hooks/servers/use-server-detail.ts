"use client";

import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import { ServerWithChannels } from "@/types/server";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

function useServerDetail(serverId: string): UseQueryResult<ServerWithChannels> {
  const query = useQuery({
    queryKey: queryKeys.servers.detail(serverId),
    queryFn: () => serverQueries.detail(serverId),
  });

  console.log(query.data);

  return query;
}

export default useServerDetail;
