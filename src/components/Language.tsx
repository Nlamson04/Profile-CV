"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { type Lang, profile as p, labels } from "@/data/profile";
import { usePathname } from "next/navigation";

const LanguageContext = createContext<{
  lang: Lang;
  setLang: (lang: Lang) => void;
}>({ lang: "vi", setLang: () => {} });
export function useLanguage() {
  const context = useContext(LanguageContext);
  return {
    ...context,
    t: (key: keyof typeof labels) => labels[key][context.lang],
  };
}
export default function Language({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("vi");
  const [ready, setReady] = useState(false);
  const path = usePathname();
  useEffect(() => {
    try {
      if (localStorage.getItem("nls-lang") === "en") setLang("en");
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("nls-lang", lang);
    } catch {}
    document.documentElement.lang = lang;
  }, [ready, lang]);
  const title =
    (path === "/3d"
      ? "3D · "
      : path === "/cv"
        ? "CV · "
        : path === "/projects"
          ? labels.projects[lang] + " · "
          : path === "/contact"
            ? labels.contact[lang] + " · "
            : "") +
    p.name[lang] +
    " — " +
    p.role[lang];
  return (
    <LanguageContext.Provider value={{ lang, setLang }}>
      <title>{title}</title>
      <meta name="description" content={p.description[lang]} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={p.description[lang]} />
      <meta property="og:locale" content={lang === "vi" ? "vi_VN" : "en_US"} />
      <meta
        property="og:locale:alternate"
        content={lang === "vi" ? "en_US" : "vi_VN"}
      />
      <meta property="og:url" content={p.domain + (path === "/" ? "" : path)} />
      {children}
    </LanguageContext.Provider>
  );
}
export function SwitchLang() {
  const { lang, setLang } = useLanguage();
  return (
    <div className="languages">
      {(["vi", "en"] as const).map((l) => (
        <button
          type="button"
          key={l}
          lang={l}
          aria-label={l === "vi" ? "Tiếng Việt" : "English"}
          aria-pressed={l === lang}
          onClick={() => setLang(l)}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
