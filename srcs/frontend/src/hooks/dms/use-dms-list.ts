"use client";

import { dmQueries } from "@/services/queries/dms";
import { queryKeys } from "@/services/query-keys";
import { ChannelMessage } from "@/types/dm";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

function useDmList(): UseQueryResult<ChannelMessage[]> {
  const query = useQuery({
    queryKey: queryKeys.dms.all(),
    queryFn: async () => {
      const channels = await dmQueries.list();
      return channels
        .filter((c) => c.type === "dm")
        .map((c) => ({
          id: c.id,
          name: c.name,
          recipientId: c.recipientId,
          recipientAvatar: c.recipientAvatar,
          type: c.type,
        }));
    },
  });

  return query;
}

export default useDmList;
