"use client";

import { memberQueries } from "@/services/queries/members";
import { queryKeys } from "@/services/query-keys";
import { ServerMember } from "@/types/server";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

function useServerMembers(serverId: string): UseQueryResult<ServerMember[]> {
  return useQuery({
    queryKey: queryKeys.servers.members(serverId),
    queryFn: () => memberQueries.list(serverId),
  });
}

export default useServerMembers;
