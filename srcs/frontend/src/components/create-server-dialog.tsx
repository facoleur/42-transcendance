"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ImageDropzone } from "@/components/ui/dropzone";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useCreateServer from "@/hooks/servers/use-create-servers";
import { IconLoader2, IconPlus } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

export const CreateServerDialog = ({
  children,
}: {
  children?: React.ReactNode;
}) => {
  const t = useTranslations("server");

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { mutate: createServer, isPending } = useCreateServer();

  const reset = () => {
    setName("");
    setIcon(null);
    setError(null);
  };

  const handleSubmit = () => {
    setError(null);
    createServer(
      { name, icon: icon ?? undefined },
      {
        onSuccess: () => {
          setOpen(false);
          reset();
        },
        onError: (error) => setError(JSON.stringify(error)),
      },
    );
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
      <DialogTrigger>{children ?? <IconPlus />}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("createServer")}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <Label>{t("serverName")}</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div className="flex flex-col gap-1">
            <Label>{t("serverIcon")}</Label>
            <ImageDropzone />
          </div>

          {error != null ? (
            <p className="text-destructive text-sm">{error}</p>
          ) : null}
        </div>

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => setOpen(false)}
            disabled={isPending}
          >
            {t("cancel")}
          </Button>
          <Button variant="default" onClick={handleSubmit} disabled={isPending}>
            {isPending ? (
              <div className="animate-spin">
                <IconLoader2 size={16} />
              </div>
            ) : (
              t("createServer")
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
