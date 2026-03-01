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
import { useTranslations } from "next-intl";
import { useState } from "react";

type LeaveServerDialogProps = {
  serverName: string;
};

export const DeleteServerDialog = (props: LeaveServerDialogProps) => {
  const t = useTranslations("server");

  const [isConfirmed, setIsConfirmed] = useState(false);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">{t("leaveServer")}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t("title", { serverName: props.serverName })}
          </DialogTitle>
        </DialogHeader>

        <DialogDescription>
          {t("description", { serverName: props.serverName })}
        </DialogDescription>

        <div>
          <Input
            label={t("confirmDeleteServer")}
            onChange={(e) =>
              setIsConfirmed(e.target.value === props.serverName)
            }
          />
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{t("cancel")}</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button disabled={!isConfirmed} variant="destructive">
              {t("leaveServer")}
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
