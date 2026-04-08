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
import { UploadImage } from "@/components/ui/upload-image";
import useDeleteServer from "@/hooks/servers/use-delete-server";
import useRenameServer from "@/hooks/servers/use-rename-server";
import { useUploadServerLogo } from "@/hooks/servers/use-upload-server-logo";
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
      <DialogContent
        aria-describedby={t("deleteServerDescription", { serverName })}
      >
        <DialogHeader>
          <DialogTitle>{t("confirmDeleteServer")}</DialogTitle>
          <DialogDescription>
            {t("deleteServerDescription", { serverName })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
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

  const {
    submit: renameServer,
    isPending: isRenaming,
    error: renameError,
    clearError: clearRenameError,
  } = useRenameServer(server.id, { onSuccess: () => setOpen(false) });

  const {
    submit: deleteServer,
    isPending: isDeleting,
    error: deleteError,
  } = useDeleteServer(server.id, { onSuccess: () => setOpen(false) });

  const { mutate: uploadLogo } = useUploadServerLogo(server.id);

  const isPending = isRenaming || isDeleting;

  const handleOpenChange = (next: boolean) => {
    if (!isPending) {
      setOpen(next);
      if (!next) {
        setName(server.name);
        clearRenameError();
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("serverSettings")}</DialogTitle>
        </DialogHeader>
        <DialogDescription className="sr-only">
          {t("serverSettings")}
        </DialogDescription>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <Label>{t("serverLogo")}</Label>
            <div className="flex items-center gap-4">
              <UploadImage
                src={server.logo}
                onUpload={uploadLogo}
                placeholder={t("uploadLogo")}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label>{t("serverName")}</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isPending}
            />
            {renameError && (
              <p className="text-sm text-red-600">{renameError}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label>{t("dangerZone")}</Label>
            <DeleteServerDialog
              serverName={server.name}
              isPending={isPending}
              onConfirm={() => deleteServer()}
            />
            {deleteError && (
              <p className="text-sm text-red-600">{deleteError}</p>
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
          <Button onClick={() => renameServer({ name })} disabled={isPending}>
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
