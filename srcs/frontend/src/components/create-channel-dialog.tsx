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
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import useCreateChannel from "@/hooks/channels/use-create-channel";
import { IconHash, IconVolume } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

type CreateChannelDialogProps = {
  children: React.ReactNode;
  serverId: string;
  defaultType: "text" | "voice";
};

const channelTypes = [
  { value: "text" as const, icon: IconHash },
  { value: "voice" as const, icon: IconVolume },
];

export const CreateChannelDialog = ({
  children,
  serverId,
  defaultType,
}: CreateChannelDialogProps) => {
  const t = useTranslations("channel");
  const [type, setType] = useState<"text" | "voice">(defaultType);
  const [name, setName] = useState("");

  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { mutate } = useCreateChannel(serverId);

  const handleSubmit = () => {
    if (!name.trim()) return;
    setError(null);
    mutate(
      { name: name.trim(), type, serverId },
      {
        onSuccess: () => {
          setOpen(false);
          setName("");
          setType(defaultType);
        },
        onError: async (err) => {
          try {
            const data = await (err as Response).json();
            setError(data.message ?? "Failed to create channel");
          } catch {
            setError("Failed to create channel");
          }
        },
      },
    );
  };

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setName("");
      setType(defaultType);
      setError(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("createChannel")}</DialogTitle>
        </DialogHeader>

        <RadioGroup
          value={type}
          onValueChange={(value) => setType(value as "text" | "voice")}
        >
          <div className="flex flex-row gap-1">
            {channelTypes.map(({ value, icon: Icon }) => (
              <FieldLabel key={value} htmlFor={value}>
                <Field orientation="horizontal">
                  <FieldContent>
                    <FieldTitle className="flex items-center gap-2">
                      <Icon size={18} />
                      {t(value)}
                    </FieldTitle>
                  </FieldContent>
                  <RadioGroupItem value={value} id={value} className="hidden" />
                </Field>
              </FieldLabel>
            ))}
          </div>
        </RadioGroup>

        <div className="flex flex-col gap-1.5">
          <Label className="text-sm font-medium">{t("channelName")}</Label>
          <Input
            value={name}
            placeholder="new-channel"
            autoFocus
            onChange={(e) => setName(e.target.value.replace(/\s/g, "-"))}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          />
          {error && <p className="text-destructive text-sm">{error}</p>}
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">{t("cancel")}</Button>
          </DialogClose>
          <Button onClick={handleSubmit}>{t("createChannelButton")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
