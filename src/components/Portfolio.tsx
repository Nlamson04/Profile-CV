"use client";
import Link from "next/link";
import { Fragment, useRef, useState, useEffect } from "react";
import {
  Mail,
  ArrowRight,
  ArrowUpRight,
  ArrowUp,
  GraduationCap,
  Copy,
  Check,
  Menu,
  X,
} from "lucide-react";
import { FaGithub, FaPython, FaJava, FaNodeJs } from "react-icons/fa6";
import {
  SiTypescript,
  SiNextdotjs,
  SiReact,
  SiTailwindcss,
  SiGreensock,
  SiMysql,
  SiNodered,
  SiThreedotjs,
  SiBlender,
  SiDocker,
  SiNginx,
  SiCloudflare,
  SiVercel,
  SiPandas,
  SiScikitlearn,
} from "react-icons/si";
import {
  Database,
  Network,
  Box,
  Braces,
  ChartSpline,
  Brain,
} from "lucide-react";
import { profile as p } from "@/data/profile";
import { academic, academicUrl, degree, repoUrl } from "@/data/education";
import campus from "@/assets/images/profile/tnut-campus.webp";
import lab from "@/assets/images/profile/lab.webp";
import network from "@/assets/images/profile/network.webp";
import { Signature } from "./Signature";
import { SwitchLang, useLanguage } from "./Language";
import { CvDownload } from "./CvDownload";
import SpiderIntro from "./SpiderIntro";
import { BlueprintReveal } from "./BlueprintReveal";
import { useMotion } from "./motion";
import Architecture from "./Architecture";
import Projects from "./Projects";
import { proposals } from "@/data/proposals";
import { useProposal } from "./useProposal";
import { Cinema, Future } from "./Lab";

const routes = {
  about: "/",
  projects: "/projects",
  contact: "/contact",
} as const;
type Page = keyof typeof routes;
const skills = [
  [FaPython, FaJava, FaNodeJs, SiTypescript],
  [SiReact, SiNextdotjs, SiTailwindcss, SiGreensock],
  [Network, SiMysql, Database, SiNodered],
  [SiThreedotjs, Box, Braces, SiBlender],
  [SiDocker, SiNginx, SiCloudflare, SiVercel],
  [SiPandas, SiScikitlearn, ChartSpline, Brain],
];
function Header({ page }: { page: Page }) {
  const { lang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const touchToggle = useRef(-Infinity);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menu.current?.focus();
      }
    };
    if (open) {
      window.addEventListener("keydown", close);
      document
        .querySelector<HTMLAnchorElement>("#nav a")
        ?.focus({ preventScroll: true });
    }
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  return (
    <header
      className="mast"
      data-theme="light"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <div className="wrap mast-inner">
        <Link
          className="brand"
          href="/"
          onClick={() => setOpen(false)}
          aria-label={p.name[lang]}
        >
          <svg
            viewBox="0 0 44 40"
            width="39"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M0 36 9 4h8l10 17 5-17h9l-9 32h-8L14 19 9 36z" />
            <path fill="#b1121f" d="M35 36l2-8h7l-2 8z" />
          </svg>
          <span>{p.name[lang]}</span>
        </Link>
        <nav aria-label={t("menu")} id="nav" className={open ? "open" : ""}>
          {(Object.keys(routes) as Page[]).map((n) => (
            <Link
              key={n}
              href={routes[n]}
              aria-current={n === page ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {t(n)}
            </Link>
          ))}
        </nav>
        <div className="tools">
          <Link
            href="/3d"
            prefetch={false}
            className="studio-link"
            aria-label={lang === "vi" ? "Mở CV 3D" : "Open 3D CV"}
          >
            <Box size={17} /> 3D
          </Link>
          <SwitchLang />
          <CvDownload />
          <button
            className="menu"
            ref={menu}
            aria-label={open ? t("close") : t("menu")}
            aria-expanded={open}
            aria-controls="nav"
            onPointerUp={(e) => {
              // A touch following a pan can finish without a compatibility click.
              if (e.pointerType !== "touch" || !e.isPrimary) return;
              const button = e.currentTarget;
              if (
                !button.contains(
                  document.elementFromPoint(e.clientX, e.clientY),
                )
              )
                return;
              touchToggle.current = performance.now();
              setOpen((current) => !current);
            }}
            onClick={(e) => {
              if (
                e.detail !== 0 &&
                performance.now() - touchToggle.current < 650
              )
                return;
              setOpen((current) => !current);
            }}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
function Hero() {
  const { lang: l, t } = useLanguage();
  const name = p.name[l].split(" ");
  return (
    <section className="hero" id="top" data-nav="top">
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <div className="availability mono">
            <i />
            {p.status[l]}
          </div>
          <h1>
            {name[0]}
            <br /> {name.slice(1).join(" ")}
            <span className="period">.</span>
          </h1>
          <h2>{p.role[l]}</h2>
          <p className="hero-summary">{p.summary[l]}</p>
          <div className="actions">
            <Link href="/projects" className="btn solid">
              {t("view")}
              <ArrowRight size={19} />
            </Link>
            <Link href="/contact" className="btn outlined">
              <Mail size={17} />
              {t("contact")}
            </Link>
            <a
              className="hero-github"
              href={p.github}
              aria-label="GitHub"
              title="GitHub"
            >
              <FaGithub size={23} />
            </a>
          </div>
        </div>
        <div className="hero-art">
          <BlueprintReveal surface={p.portrait} suit={p.portraitReveal} />
        </div>
      </div>
    </section>
  );
}
function Title({
  id,
  index,
  title,
}: {
  id: string;
  index: string;
  title: string;
}) {
  return (
    <div className="section-title">
      <div className="draw-rule" />
      <div className="section-line">
        <small className="mono">/ {index}</small>
        <h2 id={id + "-title"}>{title}</h2>
      </div>
    </div>
  );
}
function Contacts() {
  const { t, lang: l } = useLanguage();
  const { index, item: project, select } = useProposal();
  const subject = t("subject") + " " + project.name + " · " + project[l][0];
  const body =
    l === "vi"
      ? "Chào Sơn,\n\nMình muốn trao đổi về ý tưởng " +
        project.name +
        " (" +
        project[l][0] +
        ").\n\nBài toán mình đang gặp là "
      : "Hi Son,\n\nI’d like to discuss " +
        project.name +
        " (" +
        project[l][0] +
        ").\n\nThe problem I’m working on is ";
  const [message, setMessage] = useState("");
  const timeout = useRef(0);
  useEffect(() => () => clearTimeout(timeout.current), []);
  async function copy(v: string) {
    try {
      await navigator.clipboard.writeText(v);
      setMessage(t("copied") + " · " + v);
    } catch {
      setMessage(t("copyFail"));
    }
    clearTimeout(timeout.current);
    timeout.current = window.setTimeout(() => setMessage(""), 2250);
  }
  const lines = [
    [t("mail"), p.email, "mailto:" + p.email],
    ...(p.showPhonePublic ? [[t("tel"), p.phone, "tel:" + p.phone]] : []),
    ["GitHub", p.github.slice(8), p.github],
    ...(p.linkedinUrl ? [["LinkedIn", p.linkedinUrl, p.linkedinUrl]] : []),
  ];
  return (
    <section
      id="contact"
      data-nav="contact"
      data-dark="true"
      aria-labelledby="contact-title"
    >
      <div className="wrap">
        <div className="mono contact-kicker">/ 03 &nbsp; {t("contact")}</div>
        <div className="contact-heading">
          <h1 id="contact-title">
            {t("getInTouch")}
            <span className="period">.</span>
          </h1>
          <Signature name={p.name[l]} wide />
        </div>
        <div className="contact-content">
          <p>{p.showPhonePublic ? t("availability") : p.targetLevel[l]}</p>
          <div>
            {lines.map(([label, value, href]) => (
              <div className="contact-line" key={href}>
                <span className="mono">{label}</span>
                <a href={href}>
                  {value}
                  <ArrowUpRight size={17} />
                </a>
                <button
                  aria-label={t("copy") + " " + label}
                  title={t("copy")}
                  onClick={() => copy(href.startsWith("http") ? href : value)}
                >
                  {message.endsWith(value) ? (
                    <Check size={17} />
                  ) : (
                    <Copy size={17} />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="toast" role="status">
          {message}
        </div>
        <section
          className="discuss"
          id="discuss"
          aria-labelledby="discuss-title"
        >
          <h2 id="discuss-title">{t("messageAbout")}</h2>
          <div className="chooser">
            <Link
              className="selected-idea"
              href={"/projects?project=" + project.slug + "#future"}
              aria-label={t("view") + " " + project.name}
            >
              <div className={"lab-image lab-" + index} />
              <span>
                {l === "vi" ? "Xem ý tưởng" : "View concept"}{" "}
                <ArrowUpRight size={16} />
              </span>
            </Link>
            <div className="choice-text">
              <select
                aria-label={t("projectChoice")}
                value={project.slug}
                onChange={(e) => select(e.currentTarget.value)}
              >
                {proposals.map((proj) => (
                  <option key={proj.slug} value={proj.slug}>
                    {proj.name} · {proj[l][0]}
                  </option>
                ))}
              </select>
              <p aria-live="polite">{project[l][1]}</p>
              <a
                className="btn"
                href={
                  "mailto:" +
                  p.email +
                  "?subject=" +
                  encodeURIComponent(subject) +
                  "&body=" +
                  encodeURIComponent(body)
                }
              >
                {t("write")} <ArrowUpRight size={18} />
              </a>
            </div>
          </div>
        </section>
        <footer>
          <span>© 2026 {p.name[l]}</span>
          <a href="#main">
            {t("top")}
            <ArrowUp size={16} />
          </a>
        </footer>
      </div>
    </section>
  );
}
function NextPage({ page }: { page: "projects" | "contact" }) {
  const { t } = useLanguage();
  return (
    <div className="next-action">
      <Link href={routes[page]}>
        {t(page === "projects" ? "view" : "getInTouch")} <ArrowRight />
      </Link>
    </div>
  );
}
function Practice() {
  const { lang: l, t } = useLanguage();
  const images = {
    Independent: "/assets/projects/porsche-01.webp",
    "Self-Hosted": lab.src,
    Academic: "/assets/projects/tnut-01.webp",
  };
  return (
    <section
      id="practice"
      className="practice"
      aria-labelledby="practice-title"
    >
      <div className="wrap">
        <Title id="practice" title={t("practice")} index="02" />
        <ol className="timeline">
          {p.practice.map((role) => (
            <li key={role.type} className="timeline-event">
              <div className="time">
                <span className="mono">{role.type}</span>
                <span>{role.dates}</span>
                <a
                  href={images[role.type]}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    width="210"
                    src={images[role.type]}
                    alt={
                      (l === "vi" ? "Minh họa · " : "Illustration · ") +
                      role.role
                    }
                    loading="lazy"
                  />
                </a>
              </div>
              <div className="event-body">
                <h3>{role.role}</h3>
                <p>
                  {role.scope[l]}
                  {role.type === "Self-Hosted" && (
                    <>
                      {" "}
                      ·{" "}
                      <a
                        href={network.src}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {l === "vi"
                          ? "Minh họa hạ tầng"
                          : "Infrastructure illustration"}{" "}
                        ↗
                      </a>
                    </>
                  )}
                </p>
                <ul>
                  {role.entries.map((entry) => (
                    <li key={entry.title.en}>
                      <header>
                        <h4>{entry.title[l]}</h4>
                        {entry.badge !== role.type && (
                          <span className="entry-tag">{entry.badge}</span>
                        )}
                      </header>
                      <p>{entry.text[l]}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
function About() {
  const { lang: l, t } = useLanguage();
  return (
    <>
      <Hero />
      <div className="wrap content">
        <section
          id="about"
          className="section"
          data-nav="about"
          aria-labelledby="about-title"
        >
          <Title id="about" index="01" title={t("aboutHeading")} />
          <div className="about-text">
            <div className="about-links">
              <span>
                <GraduationCap size={18} />
                TNUT · {p.cohort}
              </span>
              <a href="#practice">
                {l === "vi" ? "Kinh nghiệm" : "Experience"}{" "}
                <ArrowUpRight size={15} />
              </a>
              <a href="#skills">
                {t("skills")} <ArrowUpRight size={15} />
              </a>
              <a href={p.github}>
                <FaGithub size={18} />
                GitHub <ArrowUpRight size={15} />
              </a>
            </div>
            <div>
              <p>{p.intro[l]}</p>
              <p>{p.focus[l]}</p>
              <p>{p.direction[l]}</p>
            </div>
          </div>
        </section>
      </div>
      <Practice />
      <div className="wrap content">
        <section
          id="skills"
          className="section"
          data-nav="skills"
          aria-labelledby="skills-title"
        >
          <Title id="skills" index="03" title={t("core")} />

          <div className="competencies">
            {p.competencies.map((group, i) => (
              <section key={group.title.en}>
                <h3>{group.title[l]}</h3>
                <ul>
                  {group.tools.map((name, j) => {
                    const Icon = skills[i][j];
                    return (
                      <li key={name}>
                        <Icon aria-hidden />
                        {name}
                      </li>
                    );
                  })}
                </ul>
                <p>{group.note[l]}</p>
              </section>
            ))}
          </div>
        </section>
        <section
          id="education"
          data-nav="education"
          className="section"
          aria-labelledby="education-title"
        >
          <Title id="education" index="04" title={t("education")} />
          <div className="education">
            <div className="campus">
              <a href={campus.src} target="_blank" rel="noopener noreferrer">
                <img
                  width={campus.width}
                  height={campus.height}
                  src={campus.src}
                  alt={l === "vi" ? "Cổng trường TNUT" : "TNUT campus entrance"}
                  loading="lazy"
                />
              </a>
            </div>
            <div>
              <div className="school-label">
                TNUT<span className="period">.</span>
              </div>
              <h3>{degree.school[l]}</h3>
              <p>
                {degree.level[l]} · {degree.major[l]} ·{" "}
                {degree.specialization[l]}
                <br />
                {l === "vi" ? "Lớp" : "Class"} {p.cohort} ·{" "}
                {l === "vi" ? "MSSV" : "Student ID"} {degree.studentId}
                <br />
                GPA {degree.gpa} · {degree.standing[l]}
                <br />
                <a href={academicUrl} target="_blank" rel="noopener noreferrer">
                  {degree.account[l]} · {academic} ↗
                </a>
              </p>
            </div>
          </div>
          <div className="experience">
            {p.learning.map((block, i) => (
              <article key={block.title.en}>
                <span className="mono">0{i + 1}</span>
                <h3>{block.title[l]}</h3>
                <p>
                  {block.subjects?.map((topic, j) => (
                    <Fragment key={topic.en[0]}>
                      {j > 0 && <br />}
                      <strong>{topic[l][0]}</strong> · {topic[l][1]}
                    </Fragment>
                  ))}
                  {block.coursework?.map((item, j) => (
                    <Fragment key={item.name}>
                      {j > 0 && <br />}
                      <a
                        href={repoUrl(item)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={item.owner + "/" + item.name + " · GitHub"}
                      >
                        <strong>{item.name}</strong> ↗
                      </a>{" "}
                      · {item.owner}
                      <br />
                      {item[l]}
                    </Fragment>
                  ))}
                </p>
              </article>
            ))}
          </div>
        </section>
        <div className="workflow">
          <h3>{t("learning")}</h3>
          <ul>
            {p.workflow.map((tool) => (
              <li key={tool.name}>
                <h4>{tool.name}</h4>
                <p>{tool.use[l]}</p>
              </li>
            ))}
          </ul>
        </div>
        <NextPage page="projects" />
      </div>
    </>
  );
}
function Work() {
  const { t, lang: l } = useLanguage();
  return (
    <div className="wrap work">
      <section id="projects" aria-labelledby="project-head">
        <div className="work-heading">
          <h1 id="project-head">
            {t("featured")}
            <span className="period">.</span>
          </h1>
          <div className="work-jumps">
            <a href="#archive">
              {l === "vi" ? "Thư viện dự án" : "Project gallery"}{" "}
              <ArrowUpRight size={17} />
            </a>
            <a href="#system">
              AETHER <ArrowUpRight size={17} />
            </a>
            <a href="#future">
              {t("futureProjects")} <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
        <Cinema />
        <div id="archive" className="section">
          <Title
            id="archive"
            title={l === "vi" ? "Dự án thực hành" : "Project gallery"}
            index="01"
          />
          <Projects />
        </div>
      </section>
      <section className="section" id="system" aria-labelledby="system-title">
        <Title index="02" title={t("inspect")} id="system" />
        <Architecture />
      </section>
      <Future />
      <NextPage page="contact" />
    </div>
  );
}
export default function Portfolio({ page = "about" }: { page?: Page }) {
  const { t } = useLanguage();
  useMotion();
  return (
    <>
      <a href="#main" className="skip">
        {t("skip")}
      </a>
      {page === "about" && <SpiderIntro />}
      <Header page={page} />
      <main id="main" className={page + "-page"}>
        {page === "about" ? (
          <About />
        ) : page === "projects" ? (
          <Work />
        ) : (
          <Contacts />
        )}
      </main>
    </>
  );
}
