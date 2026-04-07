"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import type { BaseServer } from "@/types/server";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { z } from "zod";

function useCreateServer({
  onSuccess,
  logoFile,
}: {
  onSuccess?: (data: BaseServer) => void | Promise<void>;
  logoFile?: File | null;
} = {}) {
  const t = useTranslations("server");

  const schema = useMemo(
    () => z.object({ name: z.string().min(1, t("validation.nameRequired")) }),
    [t],
  );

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
      403: t("errors.create.403"),
      413: t("errors.create.413"),
    },
  });
}

export default useCreateServer;
