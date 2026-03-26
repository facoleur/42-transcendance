"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/typography";
import { IconMessageOff } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import Link from "next/link";

export default function NotFound() {
  const t = useTranslations("dm.notFound");

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4">
      <IconMessageOff size={48} className="text-base-400" />
      <div className="flex flex-col items-center gap-1">
        <Label.Lg className="text-base-900 font-semibold">
          {t("title")}
        </Label.Lg>
        <Label.Sm className="text-base-500">{t("description")}</Label.Sm>
      </div>
      <Button variant="outline" asChild>
        <Link href="/channels/me">{t("returnHome")}</Link>
      </Button>
    </div>
  );
}
