import messages from "./messages.json";

export const languages = {
  vi: "Tiếng Việt",
  en: "English",
  zh: "简体中文",
  ja: "日本語",
  ko: "한국어",
  es: "Español",
};
export type Lang = keyof typeof languages;
export const isLang = (value: unknown): value is Lang =>
  typeof value === "string" && Object.hasOwn(languages, value);

// Keep the original Vietnamese/English copy at the call site.
const column = { zh: 0, ja: 1, ko: 2, es: 3 };
export function translator(l: Lang) {
  return (vi: string, en: string) => {
    if (l === "vi") return vi;
    if (l === "en") return en;
    return messages[en as keyof typeof messages]?.[column[l]] ?? en;
  };
}
