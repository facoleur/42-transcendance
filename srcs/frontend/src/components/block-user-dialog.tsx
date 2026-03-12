"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useTranslations } from "next-intl";

type BlockUserDialogProps = {
  username: string;
  children: React.ReactNode;
};

export const BlockUserDialog = ({
  username,
  children,
}: BlockUserDialogProps) => {
  const t = useTranslations("friend");

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("blockUserConfirmTitle")}</DialogTitle>
          <DialogDescription>
            {t("blockUserConfirmDescription", { username })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">{t("cancel")}</Button>
          </DialogClose>
          <Button variant="destructive">{t("blockUser")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
