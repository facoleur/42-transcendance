import { getRequestConfig } from "next-intl/server";
import { defaultLocale, Locale, locales } from "./config";
import { loadI18nTranslations } from "./loader";
import { getUserLocale } from "./locale";

export default getRequestConfig(async () => {
  let locale: Locale | undefined = await getUserLocale();

  if (!locale || !locales.includes(locale)) {
    locale = defaultLocale;
  }

  const messages = loadI18nTranslations("/src/i18n/messages/", locale);

  return {
    locale,
    messages,
  };
});
