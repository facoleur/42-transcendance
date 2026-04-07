"use client";

import { useUploadFile } from "@/hooks/use-upload-file";
import { useAuth } from "@/lib/auth-context";
import { userQueries } from "@/services/queries/users";
import { useTranslations } from "next-intl";

export function useUploadAvatar() {
  const { refetchUser } = useAuth();
  const t = useTranslations("user");

  return useUploadFile({
    mutationFn: userQueries.uploadAvatar,
    onSuccess: () => refetchUser(),
    errorMessages: {
      400: t("avatarUpload.400"),
      413: t("avatarUpload.413"),
    },
  });
}
