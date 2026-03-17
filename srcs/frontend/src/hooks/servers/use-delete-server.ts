"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import { useRouter } from "next/navigation";

function useDeleteServer(
  serverId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  const router = useRouter();

  return useMutationForm({
    mutationFn: () => serverQueries.delete(serverId),
    onSuccess: () => {
      router.push("/channels/me");
      onSuccess?.();
    },
    invalidate: [queryKeys.servers.all()],
    errorMessages: { 403: "You don't have permission to delete this server." },
  });
}

export default useDeleteServer;
