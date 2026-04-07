"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

function useDeleteServer(
  serverId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  const router = useRouter();
  const t = useTranslations("server.errors.delete");

  return useMutationForm({
    mutationFn: () => serverQueries.delete(serverId),
    onSuccess: () => {
      router.push("/channels/me");
      onSuccess?.();
    },
    invalidate: [queryKeys.servers.joined()],
    errorMessages: { 403: t("403") },
  });
}

export default useDeleteServer;
