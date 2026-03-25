"use client";

import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import { ServerWithCount } from "@/types/server";
import {
  useMutation,
  useQuery,
  useQueryClient,
  UseQueryResult,
} from "@tanstack/react-query";

function useDiscoverServers(): UseQueryResult<ServerWithCount[]> & {
  joinServer: (serverId: string) => void;
} {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: queryKeys.servers.discover(),
    queryFn: () => serverQueries.discover(),
  });

  const { mutate: joinServer } = useMutation({
    mutationFn: (serverId: string) => serverQueries.join(serverId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.servers.all() });
    },
  });

  return { ...query, joinServer };
}

export default useDiscoverServers;
