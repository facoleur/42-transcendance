"use client";

import { DeleteChannelDialog } from "@/components/delete-channel-dialog";
import { RenameChannelDialog } from "@/components/rename-channel-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/typography";
import { useVoice } from "@/lib/voice-context";
import { VoiceChannel } from "@/types/server";
import {
  IconDots,
  IconPencil,
  IconTrash,
  IconVolume,
} from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

type VoiceChannelItemProps = {
  channel: VoiceChannel;
  isAdmin: boolean;
};

export function VoiceChannelItem({ channel, isAdmin }: VoiceChannelItemProps) {
  const t = useTranslations("channel");

  const { activeChannelId, join, leave } = useVoice();
  const isActive = activeChannelId === channel.id;

  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  function handleClick() {
    isActive ? leave() : join(channel.id, channel.name, channel.serverId);
  }

  return (
    <>
      <div className="group/item hover:bg-base-200 text-base-600 hover:text-base-900 relative flex items-center duration-75 hover:duration-0">
        <div
          onClick={handleClick}
          className={`hover:bg-base-200 text-base-600 hover:text-base-900 flex flex-1 cursor-pointer items-center gap-2 p-1 duration-75 hover:duration-0 ${isActive ? "bg-base-200 text-base-900" : ""}`}
        >
          <IconVolume size={16} className={isActive ? "text-green-500" : ""} />
          <Label.Md>{channel.name}</Label.Md>
        </div>

        {isAdmin && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                className="mr-1 opacity-0 group-hover/item:opacity-100 data-[state=open]:opacity-100"
              >
                <IconDots size={14} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="right" align="start">
              <DropdownMenuItem onSelect={() => setRenameOpen(true)}>
                <IconPencil />
                {t("renameChannel")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => setDeleteOpen(true)}
              >
                <IconTrash />
                {t("deleteChannel")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      {isAdmin && (
        <>
          <RenameChannelDialog
            channel={channel}
            open={renameOpen}
            onOpenChange={setRenameOpen}
          />
          <DeleteChannelDialog
            channel={channel}
            open={deleteOpen}
            onOpenChange={setDeleteOpen}
          />
        </>
      )}
    </>
  );
}
