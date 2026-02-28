// import { getRequestConfig } from "next-intl/server";
// import { defaultLocale, Locale, locales } from "./config";
// import { getUserLocale } from "./locale";

// export default getRequestConfig(async () => {
//   let locale: Locale | undefined = await getUserLocale();

//   if (!locale || !locales.includes(locale)) {
//     locale = defaultLocale;
//   }

//   const [demo, auth, common, server] = await Promise.all([
//     import(`@/i18n/messages/${locale}/demo.json`),
//     import(`@/i18n/messages/${locale}/auth.json`),
//     import(`@/i18n/messages/${locale}/common.json`),
//     import(`@/i18n/messages/${locale}/server.json`),
//   ]);

//   return {
//     locale,
//     messages: {
//       demo: demo.default,
//       auth: auth.default,
//       common: common.default,
//       server: server.default,
//     },
//   };
// });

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
