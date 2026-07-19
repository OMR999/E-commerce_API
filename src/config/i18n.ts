import i18next from "i18next";
import Backend from "i18next-fs-backend";
import middleware from "i18next-http-middleware";

i18next
  .use(Backend)
  .use(middleware.LanguageDetector)
  .init({
    fallbackLng: "en",
    supportedLngs: ["en", "ar"],
    backend: {
      loadPath: "./locales/{{lng}}/{{ns}}.json", // translation files
    },
    ns: ["common", "errors"], // namespaces
    defaultNS: "common",
  });

export default i18next;
