"use client";

import { dmQueries } from "@/services/queries/dms";
import { queryKeys } from "@/services/query-keys";
import { DirectMessage } from "@/types/dm";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

function useDmList(): UseQueryResult<DirectMessage[]> {
  const query = useQuery({
    queryKey: queryKeys.dms.all(),
    queryFn: async () => {
      const channels = await dmQueries.list();
      return channels
        .filter((c: any) => c.type === "dm")
        .map((c: any) => {
          const recipient = c.users?.[0];
          return {
            id: c.id,
            recipientId: recipient?.id,
            recipientUsername: recipient?.username,
            // recipientAvatarUrl: recipient?.avatarUrl,
            // recipientStatus: "offline",
          } as DirectMessage;
        });
    },
  });

  return query;
}

export default useDmList;
