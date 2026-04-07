"use client";

import { useUploadFile } from "@/hooks/use-upload-file";
import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

export function useUploadServerLogo(serverId: string) {
  const queryClient = useQueryClient();
  const t = useTranslations("server");

  return useUploadFile({
    mutationFn: (file) => serverQueries.uploadLogo(serverId, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.servers.joined() });
      queryClient.invalidateQueries({ queryKey: queryKeys.servers.detail(serverId) });
    },
    errorMessages: {
      400: t("logoUpload.400"),
      413: t("logoUpload.413"),
    },
  });
}
