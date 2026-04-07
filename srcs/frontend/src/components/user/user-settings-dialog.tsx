"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { UserSettings } from "@/components/user/user-settings";
import { useTranslations } from "next-intl";

type UserSettingsDialogProps = {
  children?: React.ReactNode;
};

export const UserSettingsDialog = ({ children }: UserSettingsDialogProps) => {
  const t = useTranslations("user");

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("userSettings")}</DialogTitle>
          <DialogDescription className="sr-only">
            {t("userSettingsDescription")}
          </DialogDescription>
        </DialogHeader>
        <UserSettings />
      </DialogContent>
    </Dialog>
  );
};
