import { Download } from "lucide-react";
import { useLanguage } from "./Language";

export function CvDownload({ studio = false }: { studio?: boolean }) {
  const { lang, t } = useLanguage();
  const filename = `Nguyen-Lam-Son-${lang}.pdf`;
  return (
    <a
      className={studio ? "studio-pdf" : "head-cv"}
      href={`/downloads/${filename}`}
      download={filename}
      aria-label={
        lang === "vi"
          ? "Tải CV tiếng Việt (PDF)"
          : "Download CV in English (PDF)"
      }
    >
      <span>{t("cv")}</span>
      <Download size={studio ? 16 : 15} />
    </a>
  );
}
