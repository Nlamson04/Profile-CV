"use client";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowUp,
  ArrowUpRight,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Mail,
  ArrowUpLeft,
} from "lucide-react";
import { Facet, Photograph, Portrait } from "./room/StudioArt";
import { ProjectFilm, SkillSelector } from "./room/ChapterMedia";
import { Signature } from "./Signature";
import lab from "@/assets/images/profile/lab.webp";
import network from "@/assets/images/profile/network.webp";
import { TechnologyMarks, Tools } from "./room/Marks";
import { montage, photographs } from "./room/PortfolioShots";
import campus from "@/assets/images/profile/tnut-campus.webp";
import { Education } from "./room/Education";
import poster from "@/assets/images/studio/poster-wide.webp";
import mobilePoster from "@/assets/images/studio/poster-tall.webp";
import { skills, jobs, workflow, infrastructure } from "./room/notes";
import { CaseStudy, Note, IdeaNotes, IdeaExample } from "./room/RoomNotes";
import { tour, useRoomTour, sectionId } from "./room/useRoomTour";
import { career, profile as p } from "@/data/profile";
import { proposals } from "@/data/proposals";
import { GLBoundary, supportsGL } from "./BlueprintReveal";
import { SwitchLang, useLanguage } from "./Language";
import { CvDownload } from "./CvDownload";

const Workstation = dynamic(() => import("./Workstation"), { ssr: false });
const work = [p.cinema, ...p.projects, ...p.otherProjects];
type ScreenInfo = {
  title: string;
  subtitle: string;
  image?: string;
};

const counts = [
  1,
  p.competencies.length,
  p.practice.length,
  work.length,
  proposals.length,
  1,
  p.practice[1].entries.length,
  p.workflow.length,
];

const paired: Record<number, number> = {
  0: 8,
  1: 7,
  2: 6,

  6: 2,
  7: 1,
  8: 0,
};
const number = (i: number) => String(i).padStart(2, "0");

function ThreadMark() {
  return (
    <svg
      className="studio-mark"
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      {[1, -1].map((d) => (
        <g key={d} transform={"translate(20 0) scale(" + d + " 1)"}>
          <path d="M0 12L4 17L3 26L0 32M2 16L9 10L8 2M3 19L14 13L16 6M3 20L14 23L17 31M2 21L9 27L10 37" />
        </g>
      ))}
    </svg>
  );
}

// Preserve the CV chapter references after retiring the ranking demo.
const chapterNumber = (n: number) => number(n >= 8 ? n + 1 : n);
export function Studio() {
  const { lang: l, t } = useLanguage(),
    vi = l === "vi";
  const tabs = [
    t("about"),
    t("skills"),
    vi ? "Kinh nghiệm" : "Experience",
    t("projects"),
    t("futureProjects"),
    t("contact"),
  ];

  const names = [
    ...tabs,
    vi ? "Hạ tầng cá nhân" : "Infrastructure",
    t("learning"),
    t("education"),
  ];

  const { active, journey, root } = useRoomTour();
  const [menu, setMenu] = useState(false),
    [live, setLive] = useState<boolean | null>(null),
    [failed, fail] = useState(false),
    [ready, mark] = useState(false);
  const [entered, setEntered] = useState(false);
  const [unveiled, unveil] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setEntered(true), 700);
    return () => window.clearTimeout(timer);
  }, []);
  const menuButton = useRef<HTMLButtonElement>(null);
  const loaded = useCallback(() => mark(true), []);
  const handleFailure = useCallback(() => fail(true), []);
  useEffect(() => {
    if (!live || ready || failed) return;
    const id = window.setTimeout(handleFailure, 10000);
    return () => window.clearTimeout(id);
  }, [live, ready, failed, handleFailure]);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (reduced.matches) {
        setLive(false);
        mark(false);
      } else if (!supportsGL()) handleFailure();
      else setLive(true);
    };
    update();
    reduced.addEventListener("change", update);
    return () => reduced.removeEventListener("change", update);
  }, [handleFailure]);
  useEffect(() => {
    if (!menu) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [menu]);
  const overview = vi ? "Toàn cảnh" : "Overview";
  const headerText = vi ? "CV tiêu chuẩn" : "Standard CV";
  return (
    <main
      ref={root}
      id="studio"
      className="studio"
      data-active={active}
      data-arrived={failed || live === false || (ready && entered)}
      data-ready={ready || live === false}
      data-fallback={failed || undefined}
    >
      {!unveiled && (
        <div
          className="studio-arrival"
          aria-hidden="true"
          onAnimationEnd={(e) => {
            if (e.animationName === "studio-depart") unveil(true);
          }}
        >
          <div className="studio-lens">
            <div className="studio-crystal">
              <img
                src="/assets/liquid-spider.webp"
                width="640"
                height="640"
                alt=""
                fetchPriority="high"
              />
              <i />
            </div>
          </div>
        </div>
      )}
      <header
        className="studio-bar"
        data-menu={menu}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
        }}
      >
        <Link className="studio-back" href="/" aria-label={headerText}>
          <ThreadMark />
          <span>{headerText}</span>
          <ArrowUpLeft size={15} />
        </Link>
        <nav aria-label={t("menu")}>
          {tabs.map((tab, i) => (
            <a
              key={i}
              href={"#" + sectionId(i)}
              aria-current={
                (active > 5 ? paired[active] : active) === i
                  ? "location"
                  : undefined
              }
              onClick={() => setMenu(false)}
            >
              {tab}
            </a>
          ))}
        </nav>
        <div className="studio-actions">
          <SwitchLang />
          <CvDownload studio />
          <button
            ref={menuButton}
            className="studio-menu"
            aria-label={menu ? t("close") : t("menu")}
            aria-expanded={menu}
            aria-controls="studio-index"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
        <nav
          id="studio-index"
          hidden={!menu}
          aria-label={vi ? "Mục lục" : "Index"}
        >
          {[-1, ...tour].map((id, i) => (
            <a
              key={id}
              href={"#" + sectionId(id)}
              onClick={() => setMenu(false)}
              aria-current={active === id ? "location" : undefined}
            >
              <small>{chapterNumber(i)}</small>
              {names[id] ?? overview}
              <ArrowRight size={16} />
            </a>
          ))}
        </nav>
      </header>
      <section className="studio-hero" aria-label={p.name[l]}>
        <div className="studio-stage">
          {(!ready || failed) && (
            <picture>
              <source
                media="(max-aspect-ratio: 9/10)"
                srcSet={mobilePoster.src}
              />
              <img
                className="studio-poster"
                alt=""
                src={poster.src}
                fetchPriority="high"
              />
            </picture>
          )}
          <div className="studio-model" aria-hidden="true">
            {live && !failed && (
              <GLBoundary fail={handleFailure}>
                <Workstation
                  journey={journey}
                  name={p.name[l]}
                  fail={handleFailure}
                  ready={loaded}
                />
              </GLBoundary>
            )}
          </div>
          <div className="studio-lead">
            <div className="studio-kicker">{p.role[l]}</div>
            <h1>
              {p.name[l].split(" ").map((word, i) => (
                <span key={i}>
                  {i > 0 ? " " : ""}
                  {word}
                </span>
              ))}
            </h1>
          </div>
          <div className="studio-sign" aria-hidden="true">
            {p.role[l]}
          </div>
        </div>
      </section>
      {tour.map((id, i) => (
        <Fragment key={id}>
          {id === 8 && (
            <div className="studio-city" aria-hidden="true">
              <div className="studio-city-view">
                <div className="studio-shutters">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="studio-slice">
                      <img
                        src={campus.src}
                        loading="lazy"
                        alt=""
                        style={{ left: -100 * i + "%" }}
                      />
                    </div>
                  ))}
                </div>
                <span>TNUT · {p.cohort}</span>
              </div>
            </div>
          )}
          {id === 3 && (
            <div className="studio-reel" aria-hidden="true">
              <div className="studio-strip">
                {[0, 1].map((line) => (
                  <div key={line} className="studio-frames">
                    {[0, 1].map((pass) => (
                      <div className="studio-sequence" key={pass}>
                        {montage.slice(line * 6, line * 6 + 6).map((src) => (
                          <img key={src} src={src} loading="lazy" alt="" />
                        ))}
                      </div>
                    ))}
                  </div>
                ))}
                <span>{names[id]}</span>
              </div>
            </div>
          )}
          {id === 8 ? (
            <Education
              label={names[id]}
              id={sectionId(id)}
              number={chapterNumber(i + 1)}
            />
          ) : (
            <Chapter active={id} index={i + 1} names={names} />
          )}
        </Fragment>
      ))}
      <footer className="studio-end">
        <ThreadMark />
        <span>{p.name[l]}</span>
        <a href="#studio">
          {overview}
          <ArrowUp size={16} />
        </a>
      </footer>
    </main>
  );
}

function Chapter({
  active,
  index,
  names,
}: {
  active: number;
  index: number;
  names: string[];
}) {
  const { lang: l, t } = useLanguage(),
    vi = l === "vi";
  const [row, change] = useState(0);
  const count = counts[active],
    related = paired[active];
  const group = p.competencies[row],
    job = p.practice[row],
    project = work[row],
    idea = proposals[row];
  let screen: ScreenInfo = {
    title: p.name[l],
    subtitle: p.role[l],
    image: p.portrait,
  };
  let body = <p>{p.summary[l]}</p>,
    label = t("view"),
    href = "";
  if (active === 1) {
    screen = { title: group.title[l], subtitle: t("core") };
    body = (
      <>
        <p>{group.note[l]}</p>

        <Note
          l={l}
          items={skills[row]}
          check={
            vi
              ? [
                  "Khi thiếu dữ liệu",
                  "Điều cần kiểm tra",
                  "Thời điểm tính toán",
                  "Đồng bộ với giao diện",
                  "Bài học sau khi phát hành",
                  "Phân cụm tài chính",
                ][row]
              : [
                  "Handling gaps",
                  "What to check",
                  "When to compute",
                  "Keeping the UI in sync",
                  "After deployment",
                  "Financial clusters",
                ][row]
          }
        />
      </>
    );
  } else if (active === 2) {
    screen = {
      title: job.role,
      subtitle: job.type,
    };
    body = (
      <>
        <p className="studio-tools">{job.dates}</p>
        <p>{job.scope[l]}</p>
        <p>{jobs[row][l]}</p>
        {job.entries.map((e) => (
          <section className="room-experience" key={e.title.en}>
            <h2>{e.title[l]}</h2>
            <span>{e.badge}</span>
            <p>{e.text[l]}</p>
          </section>
        ))}
      </>
    );
  } else if (active === 3) {
    screen = {
      title: project.title[l],
      subtitle: project.category[l],
      image: "/assets/projects/" + project.images[0] + ".webp",
    };
    body = <CaseStudy item={project} l={l} />;
    label = vi ? "Mở trong danh mục" : "View in gallery";
    href = "/projects#" + project.slug;
  } else if (active === 4) {
    screen = {
      title: idea[l][0],
      subtitle: (vi ? "Ý tưởng · " : "Concept · ") + idea.name,
    };
    body = <IdeaNotes idea={idea} l={l} key={idea.slug} />;
    label = vi ? "Thử ví dụ" : "Try example";
    href = "/projects?project=" + idea.slug + "#future";
  } else if (active === 5) {
    screen = {
      title: t("getInTouch"),
      subtitle: p.name[l],
    };
    body = (
      <>
        <p>{career.invitation[l]}</p>
        <div className="studio-contact">
          <a href={"mailto:" + p.email}>
            {p.email} <Mail size={17} />
          </a>
          {p.showPhonePublic && <a href={"tel:" + p.phone}>{p.phone}</a>}
          <a href={p.github}>
            GitHub <ArrowUpRight size={17} />
          </a>
        </div>
        <h2>{vi ? "Vị trí mình quan tâm" : "What I’m looking for"}</h2>
        <p>
          {career.lead[l]}
          <strong>{career.positions[0]}</strong>,{" "}
          <strong>{career.positions[1]}</strong>
          {career.or[l]}
          <strong>{career.positions[2]}</strong>.
        </p>
        <p>{career.approach[l]}</p>
        <p>{career.goal[l]}</p>
        <h2>{vi ? "Trao đổi một ý tưởng" : "Discussing an idea"}</h2>
        <p>
          {vi
            ? "Khi viết cho mình về một dự án tương lai, bạn có thể bắt đầu với một công việc đang tốn thời gian, dữ liệu hiện có và kết quả bạn muốn kiểm chứng. Từ đó mình có thể cùng bạn chọn một tình huống nhỏ để thử trước."
            : "For a future project, tell me about a time-consuming task, the data you have and the result you want to verify. We can then choose a small case to try first."}
        </p>
      </>
    );
    label = t("messageAbout");
    href = "/contact#discuss";
  } else if (active === 6) {
    const entry = p.practice[1].entries[row];
    screen = { title: entry.title[l], subtitle: p.practice[1].type };
    body = (
      <>
        <p>{entry.text[l]}</p>
        <Note
          l={l}
          items={infrastructure[row]}
          check={vi ? "Cách khoanh vùng lỗi" : "Narrowing down a fault"}
        />
        <p className="studio-tools">{p.practice[1].scope[l]}</p>
      </>
    );
  } else if (active === 7) {
    const tool = p.workflow[row];
    screen = { title: tool.name, subtitle: vi ? "Công cụ AI" : "AI tools" };
    body = (
      <>
        <p>{tool.use[l]}</p>
        <Note
          l={l}
          items={workflow[row]}
          check={vi ? "Kiểm tra kết quả" : "Verifying the result"}
        />
      </>
    );
  }
  const photo =
    active === 6
      ? network.src
      : active === 2
        ? [
            "/assets/projects/porsche-01.webp",
            lab.src,
            "/assets/projects/tnut-01.webp",
          ][row]
        : screen.image;
  const art = active === 3 || active === 2;
  const pager = count > 1 && (
    <div className="studio-pages">
      <button
        aria-label={vi ? "Mục trước" : "Previous item"}
        onClick={() => change((row + count - 1) % count)}
      >
        <ChevronLeft size={18} />
      </button>
      <output>
        {number(row + 1)} / {number(count)}
      </output>
      <button
        aria-label={vi ? "Mục sau" : "Next item"}
        onClick={() => change((row + 1) % count)}
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
  return (
    <section
      className="studio-chapter"
      id={sectionId(active)}
      data-section={active}
      data-dark={[0, 1, 6, 5].includes(active)}
      aria-label={names[active]}
      tabIndex={-1}
    >
      <div className="studio-layout">
        <div className="studio-indexline">
          <span>{chapterNumber(index)}</span>
          {names[active]}
        </div>

        {active === 4 && (
          <div className="studio-ideas" role="group" aria-label={names[active]}>
            {proposals.map((entry, j) => (
              <button
                key={entry.slug}
                aria-pressed={row === j}
                onClick={() => change(j)}
              >
                <span
                  aria-hidden="true"
                  className={"room-concept concept-" + j}
                />
                <strong>{entry.name}</strong>
              </button>
            ))}
          </div>
        )}
        <div className="studio-visual">
          {active === 1 ? (
            <>
              <SkillSelector row={row} change={change} />
              <TechnologyMarks row={row} />
            </>
          ) : active === 7 ? (
            <Tools row={row} change={change} />
          ) : active === 5 ? (
            <Facet>
              <div className="studio-finale">
                <Signature name={p.name[l]} />
              </div>
            </Facet>
          ) : active === 4 ? (
            <div className="studio-example" key={idea.slug}>
              <Facet>
                <div className={"room-concept concept-" + row} />
              </Facet>
              <strong>{idea.name}</strong>
              <IdeaExample idea={idea} l={l} />
            </div>
          ) : active === 0 ? (
            <Portrait />
          ) : (
            <>
              {photo && (
                <Photograph
                  key={photo}
                  src={photo}
                  title={
                    (active === 6 || (active === 2 && row === 1)
                      ? vi
                        ? "Minh họa · "
                        : "Illustration · "
                      : "") + screen.title
                  }
                  wide={art}
                  images={active === 3 ? photographs(project) : undefined}
                />
              )}
              {active === 3 && (
                <ProjectFilm work={work} row={row} change={change} />
              )}
            </>
          )}
        </div>
        <article className="studio-copy">
          <div className="studio-meta">
            <span>{screen.subtitle}</span>
            {pager}
          </div>
          <div className="studio-detail" key={row}>
            <h2 className="studio-title" aria-live="polite">
              {screen.title}
            </h2>
            {body}
            {active === 0 && (
              <>
                <p>{p.focus[l]}</p>
                <p className="studio-tools">
                  {p.course[l]} · {p.cohort}
                  <br />
                  {p.university[l]}
                </p>
              </>
            )}

            <div className="studio-links">
              {href ? (
                <Link href={href}>
                  {active === 3 ? (vi ? "Chi tiết" : "Details") : label}
                  <ArrowUpRight size={17} />
                </Link>
              ) : (
                <a href="#point-3">
                  {label}
                  <ArrowRight size={17} />
                </a>
              )}
              {related !== undefined && (
                <a href={"#" + sectionId(related)}>
                  {names[related]}
                  <ArrowRight size={16} />
                </a>
              )}
              {active === 4 && (
                <Link
                  aria-label={
                    vi ? "Trao đổi về " + idea.name : "Discuss " + idea.name
                  }
                  href={"/contact?project=" + idea.slug + "#discuss"}
                >
                  <Mail size={18} />
                </Link>
              )}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
