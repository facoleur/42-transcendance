"use client";

import { DeleteChannelDialog } from "@/components/channel/delete-channel-dialog";
import { RenameChannelDialog } from "@/components/channel/rename-channel-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label, LabelSm } from "@/components/ui/typography";
import { getInitials } from "@/lib/utils";
import { useVoice } from "@/lib/voice-context";
import { TextChannel, VoiceChannel } from "@/types/server";
import {
  IconDots,
  IconHash,
  IconPencil,
  IconTrash,
  IconVolume,
  IconVolume2,
} from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useState } from "react";

type ChannelDropdownActionsProps = {
  channel: TextChannel | VoiceChannel;
  isAdmin: boolean;
};

function ChannelDropdownActions({
  channel,
  isAdmin,
}: ChannelDropdownActionsProps) {
  const t = useTranslations("channel");
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (!isAdmin) return null;

  return (
    <>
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
  );
}

type ChannelItemProps<T> = {
  channel: T;
  isAdmin: boolean;
  isActive?: boolean;
};

export function TextChannelItem({
  channel,
  isAdmin,
  isActive,
}: ChannelItemProps<TextChannel>) {
  return (
    <div
      className={`group/item hover:bg-base-200 text-base-600 hover:text-base-900 relative flex items-center duration-75 hover:duration-0 ${isActive ? "text-base-900 bg-base-200" : ""}`}
    >
      <Link
        href={`/channels/${channel.serverId}/${channel.id}`}
        className="flex min-w-0 flex-1 items-center gap-2 p-1"
      >
        <IconHash size={16} className="shrink-0" />
        <Label.Md className="truncate">{channel.name}</Label.Md>
      </Link>
      <ChannelDropdownActions channel={channel} isAdmin={isAdmin} />
    </div>
  );
}

export function VoiceChannelItem({
  channel,
  isAdmin,
}: ChannelItemProps<VoiceChannel>) {
  const { channel: activeChannel, join, speaking, participants } = useVoice();
  const isActive = activeChannel?.id === channel.id;

  return (
    <div>
      <div
        className={`group/item hover:bg-base-200 text-base-600 hover:text-base-900 relative flex items-center duration-75 hover:duration-0 ${isActive ? "text-base-900 bg-base-200" : ""}`}
      >
        <div
          onClick={() => join(channel.id, channel.name, channel.serverId)}
          className={`flex min-w-0 flex-1 cursor-pointer items-center gap-2 p-1 duration-75 hover:duration-0`}
        >
          <IconVolume size={16} className={`shrink-0`} />
          <Label.Md className="truncate">{channel.name}</Label.Md>
        </div>
        <ChannelDropdownActions channel={channel} isAdmin={isAdmin} />
      </div>

      {isActive && (
        <div>
          {participants.map((p) => {
            const isSpeaking = speaking[p.peerId] ?? false;
            return (
              <div
                key={p.peerId}
                className="ml-6 flex flex-row items-center gap-1 py-1"
              >
                <Avatar size="xs">
                  <AvatarImage src={p.avatarUrl} />
                  <AvatarFallback>{getInitials(p.username)}</AvatarFallback>
                </Avatar>

                <LabelSm
                  className={`text-base-600 flex-1 ${isSpeaking ? "text-base-900" : "text-base-600"}`}
                >
                  {p.username}
                </LabelSm>
                {isSpeaking && (
                  <IconVolume2 className="text-base-600 mr-2" size={14} />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
