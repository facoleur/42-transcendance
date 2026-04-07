"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import { useRouter } from "next/navigation";

function useLeaveServer(
  serverId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  const router = useRouter();

  return useMutationForm({
    mutationFn: () => serverQueries.leave(serverId),
    onSuccess: () => {
      router.push("/channels/me");
      onSuccess?.();
    },
    invalidate: [queryKeys.servers.all()],
    errorMessages: {
      404: "Server not found.",
    },
  });
}

export default useLeaveServer;
