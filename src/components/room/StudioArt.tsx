import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import {
  Aperture,
  ChevronRight,
  ChevronLeft,
  Maximize2,
  ScanLine,
  X,
} from "lucide-react";
import { useLanguage } from "../Language";
import { profile } from "@/data/profile";

// The stationary wrapper keeps the pointer coordinates stable as the face tilts.
export function Facet({ children }: { children: ReactNode }) {
  function track(e: PointerEvent<HTMLDivElement>) {
    if (
      e.pointerType === "touch" ||
      !matchMedia("(prefers-reduced-motion: no-preference)").matches
    )
      return;
    const face = e.currentTarget;
    const bounds = face.getBoundingClientRect();
    const x = (e.clientX - bounds.left) / bounds.width,
      y = (e.clientY - bounds.top) / bounds.height;
    face.style.setProperty("--rx", (0.5 - y) * 7 + "deg");
    face.style.setProperty("--ry", (x - 0.5) * 10 + "deg");
    face.style.setProperty("--glint-x", x * 100 + "%");
    face.style.setProperty("--glint-y", y * 100 + "%");
  }
  function reset(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.style.removeProperty("--rx");
    e.currentTarget.style.removeProperty("--ry");
  }
  return (
    <div
      className="studio-depth"
      onPointerMove={track}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      <div className="studio-face">{children}</div>
    </div>
  );
}

export function Portrait() {
  const [drawing, toggle] = useState(false);
  const { lang, t } = useLanguage();
  return (
    <Facet>
      <button
        type="button"
        className="studio-photo studio-portrait"
        aria-pressed={drawing}
        aria-label={lang === "vi" ? "Bản vẽ chân dung" : "Blueprint portrait"}
        onClick={() => toggle(!drawing)}
      >
        <img src={profile.portraitDrawing} alt="" />
        <img src={profile.portrait} alt={profile.name[lang]} />
        <span>
          {drawing ? <Aperture size={18} /> : <ScanLine size={18} />}
          {drawing ? t("showPhoto") : lang === "vi" ? "Bản vẽ" : "Blueprint"}
        </span>
      </button>
    </Facet>
  );
}

export function Photograph({
  src,
  title,
  wide,
  images,
}: {
  src: string;
  title: string;
  wide: boolean;
  images?: string[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { lang, t } = useLanguage(),
    vi = lang === "vi";
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const n = images?.length ?? 1;
  function move(dir: number) {
    setIndex((i) => (i + dir + n) % n);
  }
  return (
    <>
      <Facet>
        <button
          type="button"
          className={wide ? "studio-shot" : "studio-photo"}
          aria-label={(vi ? "Phóng to ảnh · " : "Enlarge image · ") + title}
          onClick={() => {
            setIndex(0);
            setOpen(true);
            dialog.current?.showModal();
          }}
        >
          <img src={src} alt={title} loading="lazy" />
          <span className="studio-enlarge">
            <Maximize2 size={17} />
          </span>
        </button>
      </Facet>
      <dialog
        className="studio-viewer"
        ref={dialog}
        aria-label={title}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
      >
        {open && <img key={index} src={images?.[index] ?? src} alt={title} />}
        <div>
          <span>{title}</span>
          {n > 1 && (
            <>
              <button
                aria-label={vi ? "Ảnh trước" : "Previous image"}
                onClick={() => move(-1)}
              >
                <ChevronLeft />
              </button>
              <output>
                {index + 1} / {n}
              </output>
              <button
                aria-label={vi ? "Ảnh sau" : "Next image"}
                onClick={() => move(1)}
              >
                <ChevronRight />
              </button>
            </>
          )}
          <button
            aria-label={t("close")}
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
      </dialog>
    </>
  );
}
