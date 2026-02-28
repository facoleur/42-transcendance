"use client";

import { setupQueries } from "@/services/queries/setup";
import { queryKeys } from "@/services/query-keys";
import { UserControlPanelSetup } from "@/types/user";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

function useSetup(): UseQueryResult<UserControlPanelSetup> {
  const query = useQuery({
    queryKey: queryKeys.setup.all(),
    queryFn: () => setupQueries.get(),
  });

  return query;
}

export default useSetup;
