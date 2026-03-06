"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ImageDropzone } from "@/components/ui/dropzone";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IconPlus } from "@tabler/icons-react";
import { useTranslations } from "next-intl";

export const CreateServerDialog = ({
  children,
}: {
  children?: React.ReactNode;
}) => {
  const t = useTranslations("server");

  return (
    <Dialog>
      <DialogTrigger>{children ?? <IconPlus />}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("createServer")}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <Label>{t("serverName")}</Label>
            <Input />
          </div>

          <div className="flex flex-col gap-1">
            <Label>{t("serverIcon")}</Label>
            <ImageDropzone />
          </div>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">{t("cancel")} </Button>
          </DialogClose>
          <Button variant={"default"} type="submit">{t("createServer")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
