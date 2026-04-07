"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import type { BaseServer } from "@/types/server";
import { z } from "zod";

const schema = z.object({ name: z.string().min(1, "Server name is required") });

function useCreateServer({
  onSuccess,
  logoFile,
}: {
  onSuccess?: (data: BaseServer) => void | Promise<void>;
  logoFile?: File | null;
} = {}) {
  return useMutationForm({
    schema,
    mutationFn: async ({ name }) => {
      const server = await serverQueries.create({ name });
      if (logoFile) {
        await serverQueries.uploadLogo(server.id, logoFile);
      }
      return server;
    },
    onSuccess,
    invalidate: [queryKeys.servers.all(), queryKeys.servers.joined()],
    errorMessages: {
      403: "You cannot create a server.",
    },
  });
}

export default useCreateServer;
