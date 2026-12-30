import { LanguageContext, type Language } from "../shared/i18n";
import { useState, useEffect } from "react";
import Desktop from "./Desktop";
export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem("nicobar.language");
      if (saved === "it" || saved === "ja") return saved;
    } catch {
      /* Storage may be disabled. */
    }
    return "en";
  });
  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem("nicobar.language", language);
    } catch {
      /* Session only. */
    }
  }, [language]);
  return (
    <LanguageContext value={language}>
      <Desktop setLanguage={setLanguage} />
    </LanguageContext>
  );
}
