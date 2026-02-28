"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useTranslations } from "next-intl";

type AddFriendDialogProps = {
  trigger: React.ReactNode;
};

export const AddFriendDialog = ({ trigger }: AddFriendDialogProps) => {
  const t = useTranslations("friend");

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("inviteFriends")}</DialogTitle>
        </DialogHeader>

        <Input placeholder={t("searchFriends")} />
        <div className="flex flex-row justify-end gap-2">
          <DialogClose asChild>
            <Button variant="ghost">{t("cancel")}</Button>
          </DialogClose>
          <Button>{t("addFriend")}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
