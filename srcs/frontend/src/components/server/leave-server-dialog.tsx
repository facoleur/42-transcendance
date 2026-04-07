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
import { DialogInfo } from "@/components/ui/dialog-info";
import useLeaveServer from "@/hooks/servers/use-leave-server";
import { useTranslations } from "next-intl";

type LeaveServerDialogProps = {
  serverId: string;
  serverName: string;
  children: React.ReactNode;
};

export const LeaveServerDialog = ({
  serverId,
  serverName,
  children,
}: LeaveServerDialogProps) => {
  const t = useTranslations("server");
  const { submit: leaveServer, isPending, error } = useLeaveServer(serverId);

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("leaveServer")}</DialogTitle>
          <DialogDescription>
            {t("description", { serverName })}
            <DialogInfo content={error} type="error" />
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">{t("cancel")}</Button>
          </DialogClose>
          <Button
            variant="destructive"
            onClick={() => leaveServer()}
            disabled={isPending}
          >
            {t("leaveServer")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
