"use client";

import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";
import { useQuery } from "@tanstack/react-query";

export function useBlockedUsers() {
  return useQuery({
    queryKey: queryKeys.blocks.all(),
    queryFn: () => friendQueries.listBlocks(),
  });
}
