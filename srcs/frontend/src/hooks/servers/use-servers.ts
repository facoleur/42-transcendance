"use client";

import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import { BaseServer } from "@/types/server";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

function useServers(): UseQueryResult<BaseServer[]> {
  const query = useQuery({
    queryKey: queryKeys.servers.all(),
    queryFn: () => serverQueries.list(),
  });

  return query;
}

export default useServers;
