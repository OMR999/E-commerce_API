const i18next = require("i18next");
const Backend = require("i18next-fs-backend");
const middleware = require("i18next-http-middleware");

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

module.exports = i18next;
