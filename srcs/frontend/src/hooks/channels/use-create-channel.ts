"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { channelQueries } from "@/services/queries/channels";
import { queryKeys } from "@/services/query-keys";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { z } from "zod";

function useCreateChannel(
  serverId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  const t = useTranslations("channel");

  const schema = useMemo(
    () =>
      z.object({
        name: z.string().min(1, t("validation.nameRequired")),
        type: z.enum(["text", "voice"]),
      }),
    [t],
  );

  return useMutationForm({
    schema,
    mutationFn: ({ name, type }) => channelQueries.create(name, type, serverId),
    onSuccess,
    invalidate: [queryKeys.channels.byServer(serverId)],
    errorMessages: { 403: t("errors.create.403") },
  });
}

export default useCreateChannel;
