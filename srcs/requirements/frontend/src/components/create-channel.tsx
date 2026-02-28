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
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useTranslations } from "next-intl";

type CreateChannelDialogProps = {};

export const CreateChannelDialog = ({}: CreateChannelDialogProps) => {
  const t = useTranslations("channel");

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">{t("createChannel")}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("createChannel")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-8">
          <RadioGroup defaultValue="text" className="w-fit">
            <Field orientation="horizontal">
              <RadioGroupItem value="text" id="desc-r1" />
              <FieldContent>
                <FieldLabel htmlFor="desc-r1">{t("text")}</FieldLabel>
                <FieldDescription>{t("textDescription")}</FieldDescription>
              </FieldContent>
            </Field>
            <Field orientation="horizontal">
              <RadioGroupItem value="voice" id="desc-r2" />
              <FieldContent>
                <FieldLabel htmlFor="desc-r2">{t("voice")}</FieldLabel>
                <FieldDescription>{t("voiceDescription")}</FieldDescription>
              </FieldContent>
            </Field>
          </RadioGroup>

          <Input label={t("channelName")} />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">{t("cancel")}</Button>
          </DialogClose>
          <Button type="submit">{t("createChannel")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
