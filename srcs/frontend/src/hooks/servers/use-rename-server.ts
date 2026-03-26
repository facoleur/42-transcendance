"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import { z } from "zod";

const schema = z.object({ name: z.string().min(1, "Server name is required") });

function useRenameServer(
  serverId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  return useMutationForm({
    schema,
    mutationFn: ({ name }) => serverQueries.rename(serverId, name),
    onSuccess,
    invalidate: [queryKeys.servers.all(), queryKeys.servers.detail(serverId)],
    errorMessages: { 403: "You don't have permission to rename this server." },
  });
}

export default useRenameServer;
