"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { channelQueries } from "@/services/queries/channels";
import { queryKeys } from "@/services/query-keys";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(1, "Channel name is required"),
  type: z.enum(["text", "voice"]),
});

function useCreateChannel(
  serverId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  return useMutationForm({
    schema,
    mutationFn: ({ name, type }) =>
      channelQueries.create(name, type, serverId),
    onSuccess,
    invalidate: [queryKeys.channels.byServer(serverId)],
    errorMessages: { 403: "You don't have permission to create channels." },
  });
}

export default useCreateChannel;
