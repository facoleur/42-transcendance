"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DialogInfo } from "@/components/ui/dialog-info";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UploadImage } from "@/components/ui/upload-image";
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
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const { submit, isPending, error, clearError } = useCreateServer({
    logoFile,
    onSuccess: () => {
      setOpen(false);
      setName("");
      setLogoFile(null);
    },
  });

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setName("");
      setLogoFile(null);
      clearError();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger>{children ?? <IconPlus />}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("createServer")}</DialogTitle>
          <DialogDescription className="sr-only">
            {t("createServerDescription")}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <Label>{t("serverName")}</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div className="flex flex-col gap-1">
            <Label>{t("serverIcon")}</Label>
            <UploadImage
              shape="square"
              placeholder={t("uploadLogo")}
              onUpload={(file) => setLogoFile(file)}
            />
          </div>

          {error && <DialogInfo content={error} type="error" />}
        </div>

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => handleOpenChange(false)}
            disabled={isPending}
          >
            {t("cancel")}
          </Button>
          <Button onClick={() => submit({ name })} disabled={isPending}>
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
