"use client";

import { Button } from "@/components/ui/button";
import { Locale, locales } from "@/i18n/config";
import { setUserLocale } from "@/i18n/locale";
import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function LanguageSwitcher() {
  const currentLocale = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleLocaleChange = (locale: Locale) => {
    startTransition(async () => {
      await setUserLocale(locale);
      router.refresh();
    });
  };

  return (
    <div className="flex gap-2">
      {locales.map((locale) => (
        <Button
          key={locale}
          onClick={() => handleLocaleChange(locale)}
          variant={locale === currentLocale ? "default" : "secondary"}
          size="xs"
          disabled={isPending}
        >
          {locale.toUpperCase()}
        </Button>
      ))}
    </div>
  );
}
