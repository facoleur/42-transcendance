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
import { useTranslations } from "next-intl";

type LeaveServerDialogProps = {
  serverName: string;
};

export const LeaveServerDialog = (props: LeaveServerDialogProps) => {
  const t = useTranslations("server");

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
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{t("cancel")}</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button variant="destructive">{t("leaveServer")}</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
