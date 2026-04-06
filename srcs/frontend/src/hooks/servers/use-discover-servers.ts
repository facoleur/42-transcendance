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
import { useTranslations } from "next-intl";
import { toast } from "sonner";

function useDiscoverServers(): UseQueryResult<ServerWithCount[]> & {
  joinServer: (serverId: string) => void;
} {
  const queryClient = useQueryClient();
  const t = useTranslations("server");

  const query = useQuery({
    queryKey: queryKeys.servers.discover(),
    queryFn: () => serverQueries.discover(),
  });

  const { mutate: joinServer } = useMutation({
    mutationFn: (serverId: string) => serverQueries.join(serverId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.servers.all() });
    },
    onError: () => {
      toast.error(t("joinServerError"));
    },
  });

  return { ...query, joinServer };
}

export default useDiscoverServers;
