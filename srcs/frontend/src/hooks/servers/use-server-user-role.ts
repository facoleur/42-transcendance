"use client";

import { useRequireAuth } from "@/hooks/use-require-auth";
import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import { useQuery } from "@tanstack/react-query";

function useServerUserRole(serverId: string) {
  const { user } = useRequireAuth();

  const { data: servers } = useQuery({
    queryKey: queryKeys.servers.joined(),
    queryFn: () => serverQueries.joined(),
    enabled: !!user,
  });

  const userServer = servers?.find((server) => server.id === serverId);

  return userServer?.role || false;
}

export default useServerUserRole;
