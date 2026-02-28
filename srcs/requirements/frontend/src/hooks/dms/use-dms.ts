"use client";

import { dmQueries } from "@/services/queries/dms";
import { queryKeys } from "@/services/query-keys";
import { DirectMessage } from "@/types/dm";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

function useDms(): UseQueryResult<DirectMessage[]> {
  const query = useQuery({
    queryKey: queryKeys.dms.all(),
    queryFn: () => dmQueries.list(),
  });

  return query;
}

export default useDms;
