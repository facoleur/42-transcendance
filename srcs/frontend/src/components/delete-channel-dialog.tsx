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
} from "@/components/ui/dialog";
import useDeleteChannel from "@/hooks/channels/use-delete-channel";
import { TextChannel, VoiceChannel } from "@/types/server";
import { useTranslations } from "next-intl";

type DeleteChannelDialogProps = {
  channel: TextChannel | VoiceChannel;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const DeleteChannelDialog = ({
  channel,
  open,
  onOpenChange,
}: DeleteChannelDialogProps) => {
  const t = useTranslations("channel");

  const { mutate } = useDeleteChannel(channel.serverId);

  const handleConfirm = () => {
    mutate(channel.id, { onSuccess: () => onOpenChange(false) });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t("deleteChannelTitle", { name: channel.name })}
          </DialogTitle>
          <DialogDescription>
            {t("deleteChannelDescription", { name: channel.name })}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">{t("cancel")}</Button>
          </DialogClose>
          <Button variant="destructive" onClick={handleConfirm}>
            {t("deleteChannelConfirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
