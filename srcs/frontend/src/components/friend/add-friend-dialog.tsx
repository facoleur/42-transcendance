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
import { Input } from "@/components/ui/input";
import { useSendFriendRequest } from "@/hooks/friends/use-add-friend";
import { useTranslations } from "next-intl";
import { useState } from "react";

type AddFriendDialogProps = {
  trigger: React.ReactNode;
};

export const AddFriendDialog = ({ trigger }: AddFriendDialogProps) => {
  const t = useTranslations("friend");
  const [targetUsername, setTargetUsername] = useState("");
  const {
    submit: addFriend,
    isPending,
    isSuccess,
    error,
    clearError,
  } = useSendFriendRequest({
    onSuccess: () => {
      setTargetUsername("");
    },
  });

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent onCloseAutoFocus={clearError}>
        <DialogHeader>
          <DialogTitle>{t("inviteFriends")}</DialogTitle>
          <DialogDescription className="sr-only">
            {t("inviteFriends")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-1">
          <Input
            value={targetUsername}
            onChange={(e) => setTargetUsername(e.target.value)}
            placeholder={t("searchFriends")}
          />
          {isSuccess && (
            <DialogInfo content={t("addFriendSuccess")} type="info" />
          )}

          <DialogInfo content={error} type="error" />
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">{t("cancel")}</Button>
          </DialogClose>
          <Button
            onClick={() => addFriend(targetUsername)}
            disabled={isPending}
          >
            {t("addFriend")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
