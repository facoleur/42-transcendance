"use client";

import { Label } from "@/components/ui/typography";
import { IconHash } from "@tabler/icons-react";
import { useTranslations } from "next-intl";

export default function NoChannel() {
  const t = useTranslations("channel.noChannel");

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
      <IconHash size={48} className="text-base-400" />
      <div className="flex flex-col items-center gap-1">
        <Label.Lg className="text-base-900 text-center font-semibold">
          {t("title")}
        </Label.Lg>
        <Label.Sm className="text-base-500 text-center">
          {t("description")}
        </Label.Sm>
      </div>
    </div>
  );
}
