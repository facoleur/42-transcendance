"use client";

import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import { useQuery } from "@tanstack/react-query";

function useBannedMembers(serverId: string) {
  return useQuery({
    queryKey: queryKeys.servers.bans(serverId),
    queryFn: () => serverQueries.listBans(serverId),
  });
}

export default useBannedMembers;
