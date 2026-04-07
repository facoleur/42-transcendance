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
import { DialogInfo } from "@/components/ui/dialog-info";
import { useBlockUser } from "@/hooks/friends/use-block-user";
import { Friend } from "@/types/friend";
import { useTranslations } from "next-intl";

type BlockUserDialogProps = {
  friend: Friend;
  children: React.ReactNode;
};

export const BlockUserDialog = ({ friend, children }: BlockUserDialogProps) => {
  const t = useTranslations("friend");
  const { submit: blockUser, isPending, error } = useBlockUser(friend.id);

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("blockUserConfirmTitle")}</DialogTitle>
          <DialogDescription>
            {t("blockUserConfirmDescription", { username: friend.username })}
          </DialogDescription>
        </DialogHeader>

        <DialogInfo content={error} type="error" />

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">{t("cancel")}</Button>
          </DialogClose>
          <Button
            variant="destructive"
            onClick={() => blockUser()}
            disabled={isPending}
          >
            {t("blockUser")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
