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
import { DialogInfo } from "@/components/ui/dialog-info";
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

  const { submit, isPending, error } = useDeleteChannel(
    channel.id,
    channel.serverId,
    {
      onSuccess: () => {
        onOpenChange(false);
      },
    },
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isPending) onOpenChange(next);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t("deleteChannelTitle", { name: channel.name })}
          </DialogTitle>
          <DialogDescription>
            {t("deleteChannelDescription", { name: channel.name })}
          </DialogDescription>
        </DialogHeader>

        <DialogInfo content={error} type="error" />

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost" disabled={isPending}>
              {t("cancel")}
            </Button>
          </DialogClose>
          <Button
            variant="destructive"
            onClick={() => submit()}
            disabled={isPending}
          >
            {t("deleteChannelConfirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
