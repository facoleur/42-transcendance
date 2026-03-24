"use client";

import { getPresenceStatus } from "@/hooks/use-presence";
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
        .filter((c: ChannelMessage) => c.type === "dm")
        .map((c: ChannelMessage) => {
          const recipient = c.users?.[0];
          return {
            id: c.id,
            recipientId: recipient?.id,
            recipientUsername: recipient?.username,
            // recipientAvatarUrl: recipient?.avatarUrl,
            recipientStatus: getPresenceStatus(String(recipient?.id)),
          } as ChannelMessage;
        });
    },
  });

  return query;
}

export default useDmList;
