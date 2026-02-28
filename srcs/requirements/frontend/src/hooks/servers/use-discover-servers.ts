"use client";

import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import { ServerWithCount } from "@/types/server";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

function useDiscoverServers(): UseQueryResult<ServerWithCount[]> {
  const query = useQuery({
    queryKey: queryKeys.servers.all(),
    queryFn: () => serverQueries.discover(),
  });

  return query;
}

export default useDiscoverServers;
