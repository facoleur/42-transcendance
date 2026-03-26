"use client";

import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import { BaseServer } from "@/types/server";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

function useUserServers(): UseQueryResult<BaseServer[]> {
  const query = useQuery({
    queryKey: queryKeys.servers.joined(),
    queryFn: () => serverQueries.joined(),
  });

  return query;
}

export { useUserServers };
