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
import { TextChannel, VoiceChannel } from "@/types/server";
import {
  IconDots,
  IconHash,
  IconPencil,
  IconTrash,
  IconVolume,
} from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useState } from "react";

// ── Shared dropdown (rename + delete) ────────────────────────────────────────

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

// ── Text channel ──────────────────────────────────────────────────────────────

type ChannelItemProps<T> = {
  channel: T;
  isAdmin: boolean;
};

export function TextChannelItem({
  channel,
  isAdmin,
}: ChannelItemProps<TextChannel>) {
  return (
    <div className="group/item hover:bg-base-200 text-base-600 hover:text-base-900 relative flex items-center duration-75 hover:duration-0">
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

// ── Voice channel ─────────────────────────────────────────────────────────────

export function VoiceChannelItem({
  channel,
  isAdmin,
}: ChannelItemProps<VoiceChannel>) {
  const { activeChannelId, join, leave } = useVoice();
  const isActive = activeChannelId === channel.id;

  return (
    <div className="group/item hover:bg-base-200 text-base-600 hover:text-base-900 relative flex items-center duration-75 hover:duration-0">
      <div
        onClick={() =>
          isActive ? leave() : join(channel.id, channel.name, channel.serverId)
        }
        className={`flex min-w-0 flex-1 cursor-pointer items-center gap-2 p-1 duration-75 hover:duration-0 ${isActive ? "bg-base-200 text-base-900" : ""}`}
      >
        <IconVolume
          size={16}
          className={`shrink-0 ${isActive ? "text-green-500" : ""}`}
        />
        <Label.Md className="truncate">{channel.name}</Label.Md>
      </div>
      <ChannelDropdownActions channel={channel} isAdmin={isAdmin} />
    </div>
  );
}
