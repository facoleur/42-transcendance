"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DialogInfo } from "@/components/ui/dialog-info";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useRenameChannel from "@/hooks/channels/use-rename-channel";
import { TextChannel, VoiceChannel } from "@/types/server";
import { IconLoader2 } from "@tabler/icons-react";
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

  const { submit, isPending, error, clearError } = useRenameChannel(
    channel.id,
    channel.serverId,
    { onSuccess: () => onOpenChange(false) },
  );

  useEffect(() => {
    if (open) {
      setName(channel.name);
      clearError();
    }
  }, [open, channel.name, clearError]);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isPending) onOpenChange(next);
      }}
    >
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
            onKeyDown={(e) =>
              e.key === "Enter" && submit({ name: name.trim() })
            }
          />
        </div>

        {error && <DialogInfo content={error} type="error" />}

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            {t("cancel")}
          </Button>
          <Button
            onClick={() => submit({ name: name.trim() })}
            disabled={isPending}
          >
            {isPending ? (
              <div className="animate-spin">
                <IconLoader2 size={16} />
              </div>
            ) : (
              t("renameChannelSave")
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
