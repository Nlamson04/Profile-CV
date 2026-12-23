import { cases } from "@/data/cases";
import dynamic from "next/dynamic";
import { useRef, useEffect, useState } from "react";
import { ArrowUpRight, ArrowLeft, ArrowRight, X } from "lucide-react";
import { profile as p, type Project } from "@/data/profile";
import { useLanguage } from "./Language";
import { photographs } from "./room/PortfolioShots";
const LottieSlot = dynamic(
  () =>
    import("lottie-react").then(
      ({ Lottie }) =>
        function Animation({ src }: { src: string }) {
          return <Lottie src={src} className="h-60" autoplay={false} />;
        },
    ),
  { ssr: false },
);
function Details({ project, close }: { project: Project; close: () => void }) {
  const { lang: l, t } = useLanguage();
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const images = photographs(project);
  const count = images.length;
  const step = (n: number) => setIndex((i) => (i + n + count) % count);
  useEffect(() => {
    const d = dialog.current!;
    const lock = () => window.dispatchEvent(new Event("nls-modal"));
    d.showModal();
    lock();
    return () => {
      d.close();
      lock();
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-labelledby="detail-title"
      data-lenis-prevent=""
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
      onKeyDown={(e) => {
        if (count > 1) {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }
      }}
    >
      <article>
        <div className="detail-bar">
          <span className="mono">
            {project.category[l]}
            {["porsche", "ai-books"].includes(project.slug)
              ? " · In Progress"
              : project.slug === "spider-man"
                ? " · Prototype"
                : project.slug === "tnut"
                  ? " · Coursework"
                  : ""}
          </span>
          <button type="button" aria-label={t("close")} onClick={close}>
            <X />
          </button>
        </div>
        {project.lottieSrc && <LottieSlot src={project.lottieSrc} />}
        {count > 0 && (
          <figure>
            <img src={images[index]} alt={project.title[l]} />
            {project.slug === "spider-man" && (
              <figcaption>{t("reference")}</figcaption>
            )}
            {project.slug === "tnut" && (
              <figcaption>{t("illustration")}</figcaption>
            )}
            {count > 1 && (
              <div className="gallery">
                <button onClick={() => step(-1)} aria-label={t("prev")}>
                  <ArrowLeft />
                </button>
                <span aria-live="polite">
                  {index + 1} / {count}
                </span>
                <button onClick={() => step(1)} aria-label={t("next")}>
                  <ArrowRight />
                </button>
              </div>
            )}
          </figure>
        )}
        <div className="detail-text">
          <h2 id="detail-title">{project.title[l]}</h2>
          <p>{project.summary[l]}</p>
          <p>{project.details[l]}</p>
          {cases[project.slug] && (
            <div className="detail-notes">
              <section>
                <h3>
                  {l === "vi" ? "Bài toán kỹ thuật" : "Engineering challenge"}
                </h3>
                <p>{cases[project.slug].constraint[l]}</p>
              </section>
              <section>
                <h3>{l === "vi" ? "Tình huống kiểm thử" : "Test scenario"}</h3>
                <p>{cases[project.slug].check[l]}</p>
              </section>
            </div>
          )}
          <div className="mono">{project.tech.join("   /   ")}</div>
          {project.demoUrl && <a href={project.demoUrl}>Demo ↗</a>}{" "}
          {project.repoUrl && <a href={project.repoUrl}>{t("source")} ↗</a>}
        </div>
      </article>
    </dialog>
  );
}
export default function Projects() {
  const { lang: l, t } = useLanguage();
  const [selected, select] = useState<Project | null>(null);
  const order = p.projects;
  return (
    <>
      <div className="features">
        {order.map((project, i) => (
          <button
            className={"project project-" + i}
            key={project.slug}
            id={project.slug}
            onClick={() => select(project)}
            aria-haspopup="dialog"
          >
            <div className="collage">
              <img
                loading={i < 2 ? "eager" : "lazy"}
                src={"/assets/projects/" + project.images[0] + ".webp"}
                alt={
                  project.slug === "spider-man"
                    ? t("reference")
                    : project.title[l]
                }
              />
            </div>
            <div className="project-title">
              <div>
                <span className="mono">
                  0{i + 1} &nbsp; / &nbsp; {project.category[l]}
                  {i === 0 ? " · In Progress" : ""}
                </span>
                <h3>{project.title[l]}</h3>
              </div>
              <ArrowUpRight size={32} />
            </div>
            <p className="project-summary">{project.summary[l]}</p>
            <div className="project-stack">
              {project.tech.map((tech) => (
                <span key={tech}>{tech}</span>
              ))}
            </div>
          </button>
        ))}
      </div>
      <h3 className="mono other">{t("more")}</h3>
      {p.otherProjects.map((project, i) => (
        <button
          className="project-row"
          key={project.slug}
          id={project.slug}
          onClick={() => select(project)}
          aria-haspopup="dialog"
        >
          <span className="mono">0{i + order.length + 1}</span>
          <img
            loading="lazy"
            src={"/assets/projects/" + project.images[0] + ".webp"}
            alt=""
          />
          <strong>{project.title[l]}</strong>
          <span>{project.category[l]}</span>
          <ArrowUpRight />
        </button>
      ))}
      {selected && <Details project={selected} close={() => select(null)} />}
    </>
  );
}
