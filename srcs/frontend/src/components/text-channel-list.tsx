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
import { TextChannel } from "@/types/server";
import { IconDots, IconHash, IconPencil, IconTrash } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useState } from "react";

type TextChannelItemProps = {
  channel: TextChannel;
  isAdmin: boolean;
};

const TextChannelItem = ({ channel, isAdmin }: TextChannelItemProps) => {
  const t = useTranslations("channel");
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <div className="group/item hover:bg-base-200 text-base-600 hover:text-base-900 relative flex items-center duration-75 hover:duration-0">
        <Link
          href={`/channels/${channel.serverId}/${channel.id}`}
          className="flex flex-1 items-center gap-2 p-1"
        >
          <IconHash size={16} />
          <Label.Md>{channel.name}</Label.Md>
        </Link>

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
};

export { TextChannelItem };
