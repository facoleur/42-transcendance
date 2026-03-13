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
import { useBlockUser } from "@/hooks/friends/use-block-user";
import { Friend } from "@/types/friend";
import { useTranslations } from "next-intl";

type BlockUserDialogProps = {
  friend: Friend;
  children: React.ReactNode;
};

export const BlockUserDialog = ({ friend, children }: BlockUserDialogProps) => {
  const t = useTranslations("friend");

  const { mutate: blockUser, isPending } = useBlockUser();

  // todo: implement block user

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
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">{t("cancel")}</Button>
          </DialogClose>
          <Button
            variant="destructive"
            onClick={() => {
              blockUser(friend.id);
            }}
          >
            {t("blockUser")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
