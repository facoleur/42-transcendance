"use client";

import { memberQueries } from "@/services/queries/members";
import { queryKeys } from "@/services/query-keys";
import { ServerMember } from "@/types/server";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

function useServerMembers(): UseQueryResult<ServerMember[]> {
  const query = useQuery({
    queryKey: queryKeys.members.all(),
    queryFn: () => memberQueries.list(),
  });

  return query;
}

export default useServerMembers;
