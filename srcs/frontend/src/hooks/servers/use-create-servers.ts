"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import type { BaseServer } from "@/types/server";
import { z } from "zod";

const schema = z.object({ name: z.string().min(1, "Server name is required") });

function useCreateServer({ onSuccess }: { onSuccess?: (data: BaseServer) => void | Promise<void> } = {}) {
  return useMutationForm({
    schema,
    mutationFn: ({ name }) => serverQueries.create({ name }),
    onSuccess,
    invalidate: [queryKeys.servers.all()],
  });
}

export default useCreateServer;
