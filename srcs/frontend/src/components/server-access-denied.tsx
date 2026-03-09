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
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

export function ServerAccessDenied() {
  const t = useTranslations("server");
  const router = useRouter();

  return (
    <Dialog open>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{t("accessDenied")}</DialogTitle>
          <DialogDescription>{t("accessDeniedDescription")}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button onClick={() => router.replace("/channels/me")}>
            {t("backToHome")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
