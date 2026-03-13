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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useRenameChannel from "@/hooks/channels/use-rename-channel";
import { TextChannel, VoiceChannel } from "@/types/server";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

type RenameChannelDialogProps = {
  channel: TextChannel | VoiceChannel;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const RenameChannelDialog = ({
  channel,
  open,
  onOpenChange,
}: RenameChannelDialogProps) => {
  const t = useTranslations("channel");
  const [name, setName] = useState(channel.name);

  useEffect(() => {
    if (open) setName(channel.name);
  }, [open, channel.name]);

  const { mutate } = useRenameChannel(channel.serverId);

  const handleSubmit = () => {
    if (!name.trim()) return;
    mutate(
      { channelId: channel.id, name: name.trim() },
      { onSuccess: () => onOpenChange(false) },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("renameChannel")}</DialogTitle>
          <DialogDescription>
            {t("renameChannelDescription", { name: channel.name })}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-1.5">
          <Label className="text-sm font-medium">{t("newChannelName")}</Label>
          <Input
            value={name}
            autoFocus
            onChange={(e) => setName(e.target.value.replace(/\s/g, "-"))}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          />
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">{t("cancel")}</Button>
          </DialogClose>
          <Button onClick={handleSubmit}>{t("renameChannelSave")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
