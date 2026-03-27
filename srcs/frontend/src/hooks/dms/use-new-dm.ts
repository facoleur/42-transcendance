"use client";

import { dmQueries } from "@/services/queries/dms";
import { queryKeys } from "@/services/query-keys";
import { useQueryClient } from "@tanstack/react-query";

function useNewDm() {
  const queryClient = useQueryClient();

  return (userId: string) =>
    queryClient.fetchQuery({
      queryKey: queryKeys.dms.byUser(userId),
      queryFn: () => dmQueries.single(userId),
    });
}

export default useNewDm;
