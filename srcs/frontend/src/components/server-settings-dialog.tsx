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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useDeleteServer from "@/hooks/servers/use-delete-server";
import useRenameServer from "@/hooks/servers/use-rename-server";
import { BaseServer } from "@/types/server";
import { IconLoader2 } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

type DeleteServerDialogProps = {
  serverName: string;
  isPending: boolean;
  onConfirm: () => void;
};

const DeleteServerDialog = ({
  serverName,
  isPending,
  onConfirm,
}: DeleteServerDialogProps) => {
  const t = useTranslations("server");

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="destructive" className="w-fit" disabled={isPending}>
          {t("deleteServer")}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("confirmDeleteServer")}</DialogTitle>
          <DialogDescription>
            {t("deleteServerDescription", { serverName })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose>
            <Button variant="ghost">{t("cancel")}</Button>
          </DialogClose>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={isPending}
          >
            {t("deleteServer")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

type ServerSettingsDialogProps = {
  server: BaseServer;
  children?: React.ReactNode;
};

export const ServerSettingsDialog = ({
  server,
  children,
}: ServerSettingsDialogProps) => {
  const t = useTranslations("server");

  const [open, setOpen] = useState(false);
  const [name, setName] = useState(server.name);
  const [renameError, setRenameError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const { mutate: renameServer, isPending: isRenaming } = useRenameServer(
    server.id,
  );
  const { mutate: deleteServer, isPending: isDeleting } = useDeleteServer(
    server.id,
  );

  const isPending = isRenaming || isDeleting;

  const reset = () => {
    setName(server.name);
    setRenameError(null);
    setDeleteError(null);
  };

  const handleRename = () => {
    setRenameError(null);
    renameServer(name, {
      onSuccess: () => setOpen(false),
      onError: (error) => setRenameError(JSON.stringify(error)),
    });
  };

  const handleDelete = () => {
    setDeleteError(null);
    deleteServer(undefined, {
      onSuccess: () => setOpen(false),
      onError: (error) => setDeleteError(JSON.stringify(error)),
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isPending) {
          setOpen(next);
          if (!next) reset();
        }
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("serverSettings")}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <Label>{t("serverName")}</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isPending}
            />
            {renameError && (
              <p className="text-destructive text-sm">{renameError}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label>{t("dangerZone")}</Label>
            <DeleteServerDialog
              serverName={server.name}
              isPending={isPending}
              onConfirm={handleDelete}
            />
            {deleteError && (
              <p className="text-destructive text-sm">{deleteError}</p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => setOpen(false)}
            disabled={isPending}
          >
            {t("cancel")}
          </Button>
          <Button onClick={handleRename} disabled={isPending}>
            {isRenaming ? (
              <div className="animate-spin">
                <IconLoader2 size={16} />
              </div>
            ) : (
              t("save")
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
