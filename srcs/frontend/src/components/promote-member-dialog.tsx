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
import { ServerMember } from "@/types/server";
import { IconLoader2 } from "@tabler/icons-react";
import { useTranslations } from "next-intl";

type PromoteMemberDialogProps = {
  member: ServerMember | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isPending: boolean;
};

export function PromoteMemberDialog({
  member,
  open,
  onOpenChange,
  onConfirm,
  isPending,
}: PromoteMemberDialogProps) {
  const t = useTranslations("server");

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o && !isPending) onOpenChange(false);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("promoteMember")}</DialogTitle>
          <DialogDescription>
            {t("promoteMemberDescription", {
              username: member?.username ?? "",
            })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost" disabled={isPending}>
              {t("cancel")}
            </Button>
          </DialogClose>
          <Button disabled={isPending} onClick={onConfirm}>
            {isPending ? (
              <div className="animate-spin">
                <IconLoader2 size={16} />
              </div>
            ) : (
              t("promoteMember")
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
