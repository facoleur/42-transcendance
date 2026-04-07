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
import { useRemoveFriend } from "@/hooks/friends/use-remove-friend";
import { useTranslations } from "next-intl";

type RemoveFriendDialogProps = {
  friendId: string;
  username: string;
  children: React.ReactNode;
};

export const RemoveFriendDialog = ({
  friendId,
  username,
  children,
}: RemoveFriendDialogProps) => {
  const t = useTranslations("friend");
  const { submit: removeFriend, isPending, error } = useRemoveFriend(friendId);

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("removeFriendConfirmTitle")}</DialogTitle>
          <DialogDescription>
            {t("removeFriendConfirmDescription", { username })}
          </DialogDescription>
        </DialogHeader>
        {error && <DialogInfo content={error} type="error" />}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">{t("cancel")}</Button>
          </DialogClose>
          <Button
            variant="destructive"
            onClick={() => removeFriend()}
            disabled={isPending}
          >
            {t("removeFriend")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
