"use client";

import { useTranslations } from "next-intl";

export default function DiscoverSidebar() {
  const t = useTranslations("discover");

  return (
    <div className="flex flex-col gap-2 p-2">
      <div className="text-base-600 text-sm">{t("title")}</div>
    </div>
  );
}
