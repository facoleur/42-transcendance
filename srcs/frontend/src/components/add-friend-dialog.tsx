"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useSendFriendRequest } from "@/hooks/friends/use-add-friend";
import { useTranslations } from "next-intl";
import { useState } from "react";

type AddFriendDialogProps = {
  trigger: React.ReactNode;
};

export const AddFriendDialog = ({ trigger }: AddFriendDialogProps) => {
  const t = useTranslations("friend");
  const [friendId, setFriendId] = useState("");
  const {
    mutate: addFriend,
    isPending,
    isSuccess,
    isError,
    error,
  } = useSendFriendRequest();

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("inviteFriends")}</DialogTitle>
        </DialogHeader>

        <div className="space-y-1">
          <Input
            value={friendId}
            onChange={(e) => setFriendId(e.target.value)}
            placeholder={t("searchFriends")}
          />

          {isSuccess && (
            <p className="text-sm text-green-500">{t("addFriendSuccess")}</p>
          )}
          {isError && (
            // <p className="text-sm text-red-500">{t("addFriendError")}</p>
            <p className="text-sm text-red-500">{error?.message}</p>
          )}
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">{t("cancel")}</Button>
          </DialogClose>
          <Button onClick={() => addFriend(friendId)} disabled={isPending}>
            {t("addFriend")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
