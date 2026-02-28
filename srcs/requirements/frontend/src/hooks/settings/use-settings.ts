"use client";

import { settingsQueries } from "@/services/queries/settings";
import { queryKeys } from "@/services/query-keys";
import { SettingSection } from "@/types/settings";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

function useSettings(): UseQueryResult<SettingSection> {
  const query = useQuery({
    queryKey: queryKeys.settings.all(),
    queryFn: () => settingsQueries.get(),
  });

  return query;
}

export default useSettings;
