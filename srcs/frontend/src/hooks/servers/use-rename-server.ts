"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { z } from "zod";

function useRenameServer(
  serverId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  const t = useTranslations("server");

  const schema = useMemo(
    () => z.object({ name: z.string().min(1, t("validation.nameRequired")) }),
    [t],
  );

  return useMutationForm({
    schema,
    mutationFn: ({ name }) => serverQueries.rename(serverId, name),
    onSuccess,
    invalidate: [queryKeys.servers.all(), queryKeys.servers.detail(serverId)],
    errorMessages: { 403: t("errors.rename.403") },
  });
}

export default useRenameServer;
